// Advanced PDF Export Utility - Based on Nint_Capture implementation
// Provides high-quality PDF generation with embedded CSV files and rich metadata

import { ElMessage } from 'element-plus'
import { PDFDocument, StandardFonts } from 'pdf-lib'

/**
 * Enhanced CSV data collection using advanced interception techniques
 * @param {HTMLElement} element - DOM element to search for CSV buttons
 * @returns {Promise<Array>} Array of CSV data objects
 */
async function collectCSVAssets(element) {
  const csvList = []
  const mappings = []

  // eslint-disable-next-line no-console
  console.log('CSV Assets Collection Debug:')

  // Install global CSV download blocker FIRST, before any CSV collection attempts
  if (!window.__csvDownloadBlocker) {
    window.__csvDownloadBlocker = installGlobalCSVDownloadBlocker()
    // eslint-disable-next-line no-console
    console.log('✅ Global CSV blocker installed at start of collectCSVAssets')
  }

  // Strategy 1: Try to collect from NButton-style CSV buttons (for stat pages)
  const nButtonCsvData = await collectFromNButtonStyle(element)
  if (
    nButtonCsvData &&
    nButtonCsvData.csvList &&
    nButtonCsvData.csvList.length > 0
  ) {
    csvList.push(...nButtonCsvData.csvList)
    mappings.push(...nButtonCsvData.mappings)
    // eslint-disable-next-line no-console
    console.log('✅ Strategy 1 (NButton) succeeded, skipping Strategy 2')
    return { csvList, mappings }
  }

  // Strategy 2: Find CSV download buttons in headers - traditional approach
  // Only try if Strategy 1 failed
  const containers = element.querySelectorAll(
    'div.header, div.header.slide-up, .csv-container, .Frameborder .header, .header'
  )

  // eslint-disable-next-line no-console
  console.log('Found containers:', containers.length)
  containers.forEach((container, index) => {
    // eslint-disable-next-line no-console
    console.log(
      `Container ${index}:`,
      container.className,
      container.textContent?.trim().substring(0, 50)
    )
  })

  // Process all containers to find CSV buttons
  for (let index = 0; index < containers.length; index++) {
    const header = containers[index]
    const trigger = findCsvTrigger(header)
    // eslint-disable-next-line no-console
    console.log(
      `Container ${index} CSV trigger:`,
      trigger ? 'Found' : 'Not found'
    )
    if (trigger) {
      // eslint-disable-next-line no-console
      console.log(
        'Trigger element:',
        trigger.tagName,
        trigger.textContent?.trim()
      )
    }
    if (!trigger) continue

    const title = extractTitle(header)
    const chartId = generateChartId(title, index)

    // Try different CSV data sources
    const csvData = await extractCSVData(trigger, chartId)
    if (csvData) {
      // eslint-disable-next-line no-console
      console.log('CSV data extracted successfully:', csvData.filename)
      csvList.push(csvData)
      mappings.push({
        chartId,
        title,
        csv: csvData.filename,
        columns: csvData.columns,
        headerIndex: index
      })
      break // Exit after processing the first CSV
    }
  }

  // eslint-disable-next-line no-console
  console.log('Final CSV list length:', csvList.length)
  return { csvList, mappings }
}

/**
 * Collect CSV data from NButton-style download buttons (for stat pages)
 * @param {HTMLElement} element - DOM element to search
 * @returns {Promise<Object|null>} CSV data object
 */
async function collectFromNButtonStyle(element) {
  const csvList = []
  const mappings = []

  // Use existing global blocker if available, otherwise create new one
  const blocker =
    window.__csvDownloadBlocker || installGlobalCSVDownloadBlocker()
  if (!window.__csvDownloadBlocker) {
    window.__csvDownloadBlocker = blocker
  }

  try {
    // Find all ChartFrame components with CSV buttons
    const chartFrames = element.querySelectorAll('[id$="Frame"]')

    // eslint-disable-next-line no-console
    console.log('Found ChartFrames:', chartFrames.length)

    for (const frame of chartFrames) {
      // Find CSV DL button within this frame
      const buttons = frame.querySelectorAll('button, .btn, [role="button"]')
      let csvButton = null

      for (const btn of buttons) {
        const text = (btn.textContent || '').trim()
        if (/CSV\s*DL/i.test(text)) {
          csvButton = btn
          break
        }
      }

      if (!csvButton) continue

      // eslint-disable-next-line no-console
      console.log('Found CSV button in frame:', frame.id)

      // Try to trigger download and capture the data using the blocker
      const csvData = await captureNButtonCSVDownload(csvButton, frame, blocker)
      if (csvData) {
        const title = extractTitleFromFrame(frame)
        const chartId =
          frame.id.replace('Frame', '') ||
          generateChartId(title, csvList.length)

        csvList.push(csvData)
        mappings.push({
          chartId,
          title,
          csv: csvData.filename,
          columns: csvData.columns,
          source: 'NButton'
        })

        // eslint-disable-next-line no-console
        console.log('✅ CSV data added to list:', csvData.filename)
        break // Only capture the first CSV for now
      }
    }
  } catch (error) {
    // eslint-disable-next-line no-console
    console.warn('Failed to collect from NButton style:', error)
  }
  // Note: blocker will remain active until the entire PDF export is complete
  // It will be cleaned up in the exportToAdvancedPDF finally block

  return csvList.length > 0 ? { csvList, mappings } : null
}

/**
 * Install global CSV download blocker
 * Prevents ALL CSV downloads during PDF export AND captures the first one
 * @returns {Object} Blocker controller
 */
function installGlobalCSVDownloadBlocker() {
  const originalCreateElement = document.createElement
  let isBlocking = true
  const blockedDownloads = []
  let firstCsvData = null
  let captureCount = 0
  const capturedAnchors = [] // インターセプトされたanchor要素を保存
  let captureResolve = null // Promise resolver for waiting
  const capturePromise = new Promise((resolve) => {
    captureResolve = resolve
  })
  let observer = null // MutationObserver for new anchors
  const originalAnchorClick = HTMLAnchorElement.prototype.click // Store original for cleanup
  const originalRevokeObjectURL = URL.revokeObjectURL
  const preservedBlobUrls = new Set()

  // Override revokeObjectURL to prevent premature cleanup of blobs we want to capture
  URL.revokeObjectURL = function (url) {
    if (isBlocking && typeof url === 'string' && url.startsWith('blob:')) {
      // eslint-disable-next-line no-console
      console.log('🛡️ Preserving blob URL during PDF export capture:', url)
      preservedBlobUrls.add(url)
      return
    }
    return originalRevokeObjectURL.call(URL, url)
  }

  // Global click event listener to block CSV downloads at the earliest stage
  const globalClickHandler = function (ev) {
    if (!isBlocking) return

    const target = ev.target
    const buttonText = (target.textContent || target.innerText || '').trim()
    const isCsvButton = /CSV\s*DL/i.test(buttonText)

    // Check for anchor element
    const anchor =
      target.closest('a') || (target.tagName === 'A' ? target : null)

    // If CSV button clicked, allow it to proceed so it can create the anchor
    // The anchor will be caught by HTMLAnchorElement.prototype.click override
    if (isCsvButton && !anchor) {
      // eslint-disable-next-line no-console
      console.log(
        '🔍 CSV button clicked, allowing event to proceed for anchor creation...'
      )
      // Don't prevent default - let the button handler create the anchor
      return // Allow the event to proceed
    }

    // Check anchor for CSV download
    if (anchor) {
      const filename = anchor.getAttribute('download') || ''
      const href = anchor.getAttribute('href') || anchor.href || ''

      if (
        filename.endsWith('.csv') ||
        href.includes('csv') ||
        /\.csv(\?|$)/i.test(href)
      ) {
        ev.preventDefault()
        ev.stopPropagation()
        ev.stopImmediatePropagation()

        captureCount++

        if (captureCount === 1 && !firstCsvData) {
          firstCsvData = { href, filename, element: anchor }
          // eslint-disable-next-line no-console
          console.log(
            '📥 Captured first CSV blob for PDF (click handler):',
            filename,
            'href:',
            href
          )
          if (captureResolve) {
            captureResolve(firstCsvData)
          }
        } else {
          // eslint-disable-next-line no-console
          console.log(
            '🚫 Blocked CSV download (count:',
            captureCount,
            '):',
            filename || href
          )
        }

        blockedDownloads.push({ filename, href })
        return false
      }
    }
  }

  // Add event listener at capture phase (earliest possible)
  document.addEventListener('click', globalClickHandler, true)

  // Override HTMLAnchorElement.prototype.click to block ALL CSV downloads globally
  HTMLAnchorElement.prototype.click = function (...args) {
    if (!isBlocking) return originalAnchorClick.apply(this, args)

    const filename = this.getAttribute('download') || this.download || ''
    const href = this.getAttribute('href') || this.href || ''

    // Check if this is a CSV download
    if (
      filename.endsWith('.csv') ||
      href.includes('csv') ||
      /\.csv(\?|$)/i.test(href)
    ) {
      captureCount++

      // Capture the first CSV data
      if (captureCount === 1 && !firstCsvData) {
        firstCsvData = { href, filename, element: this }
        // eslint-disable-next-line no-console
        console.log(
          '📥 Captured CSV from anchor.click():',
          filename,
          'href:',
          href
        )
        if (captureResolve) {
          captureResolve(firstCsvData)
        }
      } else {
        // eslint-disable-next-line no-console
        console.log('🚫 Blocked CSV download (prototype):', filename || href)
      }

      blockedDownloads.push({ filename, href })
      return // Prevent download
    }

    return originalAnchorClick.apply(this, args)
  }

  // Override createElement to track new anchors (prototype.click already handles blocking)
  document.createElement = function (tagName) {
    const element = originalCreateElement.call(document, tagName)
    if (tagName.toLowerCase() === 'a' && isBlocking) {
      capturedAnchors.push(element)
    }
    return element
  }

  // Use MutationObserver to capture dynamically created CSV anchors
  observer = new MutationObserver((mutations) => {
    if (!isBlocking || firstCsvData) return

    mutations.forEach((mutation) => {
      mutation.addedNodes.forEach((node) => {
        if (node.nodeType === 1) {
          // Element node
          const anchor = node.tagName === 'A' ? node : node.querySelector('a')
          if (anchor) {
            const filename = anchor.getAttribute('download') || ''
            const href = anchor.getAttribute('href') || anchor.href || ''
            if (
              (filename.endsWith('.csv') ||
                href.includes('csv') ||
                /\.csv(\?|$)/i.test(href)) &&
              !firstCsvData
            ) {
              captureCount++
              firstCsvData = { href, filename, element: anchor }
              // eslint-disable-next-line no-console
              console.log(
                '📥 Captured CSV from dynamically created anchor:',
                filename,
                'href:',
                href
              )
              if (captureResolve) {
                captureResolve(firstCsvData)
              }
            }
          }
        }
      })
    })
  })
  observer.observe(document.body, { childList: true, subtree: true })

  let checkInterval = null

  const deactivateFn = () => {
    isBlocking = false
    URL.revokeObjectURL = originalRevokeObjectURL
    document.createElement = originalCreateElement
    document.removeEventListener('click', globalClickHandler, true)
    HTMLAnchorElement.prototype.click = originalAnchorClick
    if (observer) observer.disconnect()
    if (checkInterval) clearInterval(checkInterval)
    preservedBlobUrls.forEach((url) => {
      try {
        originalRevokeObjectURL.call(URL, url)
      } catch (e) {
        // Ignore errors
      }
    })

    // eslint-disable-next-line no-console
    console.log(
      `✅ CSV blocker deactivated. Blocked ${
        blockedDownloads.length
      } downloads, captured ${firstCsvData ? 1 : 0} for PDF.`
    )
  }

  // Also periodically check for anchors that might be created (fallback)
  checkInterval = setInterval(() => {
    if (!isBlocking || firstCsvData) {
      if (checkInterval) {
        clearInterval(checkInterval)
        checkInterval = null
      }
      return
    }
    const anchors = document.querySelectorAll(
      'a[download*=".csv"], a[href*="csv"]'
    )
    for (const anchor of anchors) {
      const filename = anchor.getAttribute('download') || ''
      const href = anchor.getAttribute('href') || anchor.href || ''
      if (
        (filename.endsWith('.csv') ||
          href.includes('csv') ||
          /\.csv(\?|$)/i.test(href)) &&
        !firstCsvData
      ) {
        captureCount++
        firstCsvData = { href, filename, element: anchor }
        // eslint-disable-next-line no-console
        console.log(
          '📥 Captured CSV from periodic check:',
          filename,
          'href:',
          href
        )
        if (captureResolve) {
          captureResolve(firstCsvData)
        }
        if (checkInterval) {
          clearInterval(checkInterval)
          checkInterval = null
        }
        break
      }
    }
  }, 50) // Check every 50ms

  return {
    getFirstCsv: () => {
      // eslint-disable-next-line no-console
      console.log('🔍 getFirstCsv called, firstCsvData:', firstCsvData)
      return firstCsvData
    },
    waitForFirstCsv: (timeout = 4000) => {
      return Promise.race([
        capturePromise,
        new Promise((resolve) => setTimeout(() => resolve(null), timeout))
      ])
    },
    deactivate: deactivateFn,
    getBlockedCount: () => blockedDownloads.length,
    getCapturedAnchors: () => capturedAnchors,
    originalRevokeObjectURL
  }
}

/**
 * Capture CSV download from NButton-style button using global blocker
 * @param {HTMLElement} button - CSV button element
 * @param {HTMLElement} frame - ChartFrame element
 * @param {Object} blocker - Global CSV blocker
 * @returns {Promise<Object|null>} CSV data object
 */
async function captureNButtonCSVDownload(button, frame, blocker) {
  try {
    // eslint-disable-next-line no-console
    console.log('🎯 Triggering CSV button to capture data...')

    // Trigger button click - blocker will intercept the anchor creation
    button.click()

    // Wait for the blocker to capture the first CSV data (with timeout)
    // eslint-disable-next-line no-console
    console.log('⏳ Waiting for CSV data to be captured by blocker...')

    const firstCsv = await blocker.waitForFirstCsv(4000)

    if (firstCsv && firstCsv.href) {
      try {
        // eslint-disable-next-line no-console
        console.log(
          '📥 Fetching CSV data from blob:',
          firstCsv.filename,
          'href:',
          firstCsv.href
        )

        // Convert blob URL to actual data
        const response = await fetch(firstCsv.href)
        const blob = await response.blob()
        const bytes = new Uint8Array(await blob.arrayBuffer())

        // eslint-disable-next-line no-console
        console.log(
          '✅ CSV data fetched successfully:',
          firstCsv.filename,
          bytes.length,
          'bytes'
        )

        // Clean up: revoke the blob URL
        if (
          firstCsv.href.startsWith('blob:') &&
          typeof blocker.originalRevokeObjectURL === 'function'
        ) {
          blocker.originalRevokeObjectURL.call(URL, firstCsv.href)
        }

        return {
          filename: firstCsv.filename,
          bytes: Array.from(bytes),
          columns: peekColumns(bytes)
        }
      } catch (error) {
        // eslint-disable-next-line no-console
        console.warn('❌ Failed to fetch blob:', error)
        return null
      }
    } else {
      // eslint-disable-next-line no-console
      console.warn(
        '⚠️ No CSV data captured from button click after waiting. FirstCsv:',
        firstCsv
      )
      return null
    }
  } catch (error) {
    // eslint-disable-next-line no-console
    console.warn('❌ Failed to trigger CSV button:', error)
    return null
  }
}

/**
 * Extract title from ChartFrame
 * @param {HTMLElement} frame - ChartFrame element
 * @returns {string} Extracted title
 */
function extractTitleFromFrame(frame) {
  const titleEl = frame.querySelector('.header h4, .header .title, h4, .title')
  if (titleEl) {
    const text = (titleEl.textContent || '').trim()
    return text.replace(/\b(?:XLS\s*DL|CSV\s*DL|XLS\s*ALL)\b/gi, '').trim()
  }
  return 'Chart Data'
}

/**
 * Find CSV download trigger element
 * @param {HTMLElement} scope - Search scope
 * @returns {HTMLElement|null} CSV trigger element
 */
function findCsvTrigger(scope) {
  const candidates = [
    ...scope.querySelectorAll('a[href]'),
    ...scope.querySelectorAll('button,[role=button],.btn,.button,span,div')
  ]

  // eslint-disable-next-line no-console
  console.log('findCsvTrigger - Total candidates:', candidates.length)

  const csvElements = candidates.filter((el) => {
    const text = (el.innerText || el.textContent || '').trim()
    const aria = (el.getAttribute('aria-label') || '').trim()
    const className = el.className || ''

    // より詳細なデバッグ情報
    if (text || aria || className) {
      // eslint-disable-next-line no-console
      console.log(
        'Checking element:',
        el.tagName,
        'text:',
        text,
        'aria:',
        aria,
        'class:',
        className
      )
    }

    const isMatch =
      /CSV\s*DL/i.test(text) || /CSV/i.test(aria) || /csv/i.test(className)
    if (isMatch) {
      // eslint-disable-next-line no-console
      console.log('Found CSV element:', el.tagName, text, className)
    }
    return isMatch
  })

  // eslint-disable-next-line no-console
  console.log('Found CSV elements:', csvElements.length)

  // Priority order: links with href > buttons > other clickable elements
  // 1. Prefer links with href
  const firstLink = csvElements.find(
    (el) => el.tagName === 'A' && el.hasAttribute('href')
  )
  if (firstLink) {
    // eslint-disable-next-line no-console
    console.log('Selected CSV trigger: LINK with href')
    return firstLink
  }

  // 2. Prefer actual button elements
  const firstButton = csvElements.find((el) => el.tagName === 'BUTTON')
  if (firstButton) {
    // eslint-disable-next-line no-console
    console.log('Selected CSV trigger: BUTTON element')
    return firstButton
  }

  // 3. Look for button-like elements inside divs
  for (const el of csvElements) {
    if (el.tagName === 'DIV') {
      // Check if this div contains a button
      const button = el.querySelector('button')
      if (button) {
        // eslint-disable-next-line no-console
        console.log('Selected CSV trigger: BUTTON inside DIV')
        return button
      }
    }
  }

  // 4. Fallback to first element
  // eslint-disable-next-line no-console
  console.log(
    'Selected CSV trigger: Fallback to first element',
    csvElements[0]?.tagName
  )
  return csvElements[0] || null
}

/**
 * Extract title from header element
 * @param {HTMLElement} header - Header element
 * @returns {string} Extracted title
 */
function extractTitle(header) {
  const selectors = [
    '.title',
    '.graph-title',
    '.table-title',
    '[data-title]',
    'strong',
    'b'
  ]

  for (const selector of selectors) {
    const el = header.querySelector(selector)
    if (el) {
      const raw = (el.innerText || el.textContent || '').trim()
      const cleaned = raw
        .replace(/\b(?:XLS\s*DL|CSV\s*DL)\b/gi, '')
        .replace(/\s{2,}/g, ' ')
        .trim()
      if (cleaned) return cleaned
    }
  }

  // Fallback: get visible text from header
  const visible = Array.from(header.querySelectorAll('*'))
    .map((n) => (n.innerText || '').trim())
    .filter(Boolean)
    .join(' ')

  return visible
    .replace(/\b(?:XLS\s*DL|CSV\s*DL)\b/gi, '')
    .replace(/\s{2,}/g, ' ')
    .trim()
    .slice(0, 60)
}

/**
 * Generate unique chart ID
 * @param {string} title - Chart title
 * @param {number} index - Index number
 * @returns {string} Unique chart ID
 */
function generateChartId(title, index) {
  const base =
    (title || 'untitled')
      .toLowerCase()
      .replace(/[^\w-]+/g, '_')
      .replace(/^_+|_+$/g, '')
      .slice(0, 48) || 'untitled'
  let out = base
  let i = 2

  window.___slugSet = window.___slugSet || new Set()
  while (window.___slugSet.has(out)) {
    out = `${base}_${i++}`
  }
  window.___slugSet.add(out)
  return out
}

/**
 * Extract CSV data from trigger element
 * @param {HTMLElement} trigger - CSV trigger element
 * @param {string} chartId - Chart ID
 * @returns {Promise<Object|null>} CSV data object
 */
async function extractCSVData(trigger, chartId) {
  const href = (trigger.getAttribute('href') || '').trim()

  // Handle data: URLs
  if (/^data:text\/csv/i.test(href)) {
    const bytes = dataUrlToUint8(href)
    const filename = trigger.getAttribute('download') || `${chartId}.csv`
    return {
      filename,
      bytes: Array.from(bytes),
      columns: peekColumns(bytes)
    }
  }

  // Handle HTTP URLs
  if (
    href &&
    /^(https?:)?\/\//.test(href) &&
    (/\.csv(\?|$)/i.test(href) ||
      /(?:^|[?&])(format|type|export)=csv/i.test(href))
  ) {
    try {
      const abs = new URL(href, location.href).toString()
      const resp = await fetch(abs, { credentials: 'include' })
      const blob = await resp.blob()
      const bytes = new Uint8Array(await blob.arrayBuffer())
      const filename =
        pickFilename(resp.headers.get('Content-Disposition')) ||
        basename(abs) ||
        `${chartId}.csv`
      return {
        filename,
        bytes: Array.from(bytes),
        columns: peekColumns(bytes)
      }
    } catch (error) {
      // eslint-disable-next-line no-console
      console.warn('Failed to fetch CSV from URL:', error)
    }
  }

  // Try to intercept CSV download
  return await interceptCSVDownload(trigger, chartId)
}

/**
 * Install CSV download interceptor (following Nint_Capture approach)
 * Completely prevents CSV downloads and captures the data instead
 */
function installCSVInterceptor() {
  let capturedCSVs = []
  let isActive = false

  // Message handler for captured CSV data
  window.addEventListener('message', (ev) => {
    const msg = ev.data
    if (!msg || msg.__nintec_csv_interceptor !== true) return

    if (msg.type === 'CSV_DATA') {
      capturedCSVs.push({
        filename: msg.filename || 'data.csv',
        bytes: msg.bytes,
        columns: peekColumns(new Uint8Array(msg.bytes))
      })
    }
  })

  // Global click event listener to block CSV downloads at the earliest stage
  const globalClickHandler = function (ev) {
    if (!isActive) return

    const target = ev.target
    const anchor =
      target.closest('a') || (target.tagName === 'A' ? target : null)

    if (anchor) {
      const filename = anchor.getAttribute('download') || ''
      const href = anchor.getAttribute('href') || anchor.href || ''

      // Check if this is a CSV download
      if (
        filename.endsWith('.csv') ||
        href.includes('csv') ||
        /\.csv(\?|$)/i.test(href)
      ) {
        ev.preventDefault()
        ev.stopPropagation()
        ev.stopImmediatePropagation()
        // eslint-disable-next-line no-console
        console.log('🚫 CSV interceptor blocked download:', filename || href)
        return false
      }
    }
  }

  // Add event listener at capture phase (earliest possible) - but don't add it yet, wait for activate
  // We'll add it in activate() and remove it in deactivate()

  // Override anchor click (following Nint_Capture)
  const originalAnchorClick = HTMLAnchorElement.prototype.click
  HTMLAnchorElement.prototype.click = function (...args) {
    if (!isActive) return originalAnchorClick.apply(this, args)

    try {
      const href = this.getAttribute('href') || ''
      const filename = (this.getAttribute('download') || '').trim()

      // Handle data: URLs
      if (/^data:text\/csv/i.test(href)) {
        const csvData = dataUrlToUint8(href)
        window.postMessage(
          {
            __nintec_csv_interceptor: true,
            type: 'CSV_DATA',
            filename: filename || 'data.csv',
            bytes: Array.from(csvData)
          },
          '*'
        )
        return // Prevent actual download
      }

      // Handle blob: URLs
      if (href.startsWith('blob:')) {
        fetch(href)
          .then((r) => r.blob())
          .then((b) => b.arrayBuffer())
          .then((buf) => {
            window.postMessage(
              {
                __nintec_csv_interceptor: true,
                type: 'CSV_DATA',
                filename: filename || 'data.csv',
                bytes: Array.from(new Uint8Array(buf))
              },
              '*'
            )
          })
          .catch(() => {})
        return // Prevent actual download
      }

      // Handle HTTP URLs
      if (
        /\.csv(\?|$)/i.test(href) ||
        /(?:^|[?&])(format|type|export)=csv/i.test(href)
      ) {
        const abs = new URL(href, location.href).toString()
        fetch(abs, { credentials: 'include' })
          .then((r) => r.blob())
          .then((b) => b.arrayBuffer())
          .then((buf) => {
            window.postMessage(
              {
                __nintec_csv_interceptor: true,
                type: 'CSV_DATA',
                filename: filename || basename(abs),
                bytes: Array.from(new Uint8Array(buf))
              },
              '*'
            )
          })
          .catch(() => {})
        return // Prevent actual download
      }
    } catch (error) {
      console.warn('CSV interception error:', error)
    }

    return originalAnchorClick.apply(this, args)
  }

  // Override window.open (following Nint_Capture)
  const originalWindowOpen = window.open
  window.open = function (url, ...rest) {
    if (isActive && typeof url === 'string') {
      try {
        if (/^data:text\/csv/i.test(url)) {
          const csvData = dataUrlToUint8(url)
          window.postMessage(
            {
              __nintec_csv_interceptor: true,
              type: 'CSV_DATA',
              filename: 'data.csv',
              bytes: Array.from(csvData)
            },
            '*'
          )
          return null
        }

        if (url.startsWith('blob:')) {
          fetch(url)
            .then((r) => r.blob())
            .then((b) => b.arrayBuffer())
            .then((buf) => {
              window.postMessage(
                {
                  __nintec_csv_interceptor: true,
                  type: 'CSV_DATA',
                  filename: 'data.csv',
                  bytes: Array.from(new Uint8Array(buf))
                },
                '*'
              )
            })
            .catch(() => {})
          return null
        }

        if (
          /\.csv(\?|$)/i.test(url) ||
          /(?:^|[?&])(format|type|export)=csv/i.test(url)
        ) {
          const abs = new URL(url, location.href).toString()
          fetch(abs, { credentials: 'include' })
            .then((r) => r.blob())
            .then((b) => b.arrayBuffer())
            .then((buf) => {
              window.postMessage(
                {
                  __nintec_csv_interceptor: true,
                  type: 'CSV_DATA',
                  filename: basename(abs),
                  bytes: Array.from(new Uint8Array(buf))
                },
                '*'
              )
            })
            .catch(() => {})
          return null
        }
      } catch (error) {
        // eslint-disable-next-line no-console
        console.warn('CSV interception error:', error)
      }
    }

    return originalWindowOpen.apply(window, [url, ...rest])
  }

  // Click event interceptor
  document.addEventListener(
    'click',
    (ev) => {
      if (!isActive) return

      const target = ev.target
      if (!looksCsvTrigger(target)) return

      const anchor = target.closest('a')
      if (anchor) {
        try {
          anchor.click() // This will trigger our overridden click method
          ev.preventDefault()
          ev.stopImmediatePropagation()
        } catch (error) {
          // eslint-disable-next-line no-console
          console.warn('CSV click interception error:', error)
        }
      }
    },
    true
  )

  // Helper function to check if element looks like CSV trigger
  function looksCsvTrigger(node) {
    if (!node) return false
    const el = node.closest('a,button,[role=button],.btn,.button,span,div')
    if (!el) return false
    const text = (
      (el.innerText || el.textContent || '') +
      ' ' +
      (el.getAttribute('aria-label') || '') +
      ' ' +
      (el.className || '')
    ).toLowerCase()
    return /\bcsv\s*dl\b/.test(text) || /\bcsv\b/.test(text)
  }

  return {
    activate: () => {
      isActive = true
      capturedCSVs = []
      // Add global click handler when activated
      document.addEventListener('click', globalClickHandler, true)
    },
    deactivate: () => {
      isActive = false
      // Remove global click handler when deactivated
      document.removeEventListener('click', globalClickHandler, true)
    },
    getCapturedCSVs: () => capturedCSVs.slice(), // Return copy
    clearCapturedCSVs: () => {
      capturedCSVs = []
    }
  }
}

/**
 * Intercept CSV download using Nint_Capture approach
 * @param {HTMLElement} trigger - CSV trigger element
 * @param {string} chartId - Chart ID
 * @returns {Promise<Object|null>} CSV data object
 */
async function interceptCSVDownload(trigger, chartId) {
  // Install interceptor if not already installed
  if (!window.__csvInterceptor) {
    window.__csvInterceptor = installCSVInterceptor()
  }

  const interceptor = window.__csvInterceptor

  return new Promise((resolve) => {
    let timeoutId = null
    let messageHandler = null

    // Set up message handler for this specific request
    messageHandler = (ev) => {
      const msg = ev.data
      if (
        !msg ||
        msg.__nintec_csv_interceptor !== true ||
        msg.type !== 'CSV_DATA'
      )
        return

      // Clean up message handler only, keep interceptor active to continue blocking CSV downloads
      if (timeoutId) clearTimeout(timeoutId)
      window.removeEventListener('message', messageHandler)
      // Do not deactivate interceptor here - keep it active until PDF export completes

      resolve({
        filename: msg.filename || `${chartId}.csv`,
        bytes: msg.bytes,
        columns: peekColumns(new Uint8Array(msg.bytes))
      })
    }

    window.addEventListener('message', messageHandler)

    // Activate interceptor and click trigger
    interceptor.activate()
    trigger.click()

    // Timeout after 20 seconds
    // Note: Do not deactivate interceptor on timeout to keep blocking CSV downloads
    timeoutId = setTimeout(() => {
      window.removeEventListener('message', messageHandler)
      // Keep interceptor active to continue blocking CSV downloads even after timeout
      // eslint-disable-next-line no-console
      console.warn(
        '⚠️ CSV download timeout - interceptor remains active to block downloads'
      )
      resolve(null)
    }, 20000)
  })
}

/**
 * Convert data URL to Uint8Array
 * @param {string} dataUrl - Data URL
 * @returns {Uint8Array} Byte array
 */
function dataUrlToUint8(dataUrl) {
  const match = dataUrl.match(/^data:.*?;base64,(.*)$/)
  const base64 = match ? match[1] : dataUrl
  const binary = atob(base64)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i)
  }
  return bytes
}

/**
 * Extract filename from Content-Disposition header
 * @param {string} contentDisposition - Content-Disposition header value
 * @returns {string} Filename
 */
function pickFilename(contentDisposition) {
  if (!contentDisposition) return ''
  const match = /filename\*=UTF-8''([^;]+)|filename="?([^"]+)"?/i.exec(
    contentDisposition
  )
  return match ? decodeURIComponent(match[1] || match[2] || '') : ''
}

/**
 * Extract basename from URL
 * @param {string} url - URL
 * @returns {string} Basename
 */
function basename(url) {
  try {
    return decodeURIComponent((url.split('/').pop() || '').split('?')[0])
  } catch {
    return 'file.csv'
  }
}

/**
 * Peek at CSV columns
 * @param {Uint8Array} bytes - CSV bytes
 * @returns {Array} Column names
 */
function peekColumns(bytes) {
  try {
    const text = new TextDecoder('utf-8').decode(bytes)
    const line = text.split(/\r?\n/)[0] || ''
    return line
      .split(',')
      .map((c) => c.trim())
      .filter(Boolean)
      .slice(0, 20)
  } catch {
    return []
  }
}

/**
 * Extract page text information
 * @param {HTMLElement} element - DOM element
 * @returns {Object} Page text information
 */
function extractPageText(element) {
  const title =
    element.querySelector('.title')?.textContent || document.title || ''
  const breadcrumbs = readBreadcrumbs(element)
  const legend = Array.from(element.querySelectorAll('.header'))
    .map((el) => el.textContent?.trim())
    .filter(Boolean)
  const activeNav = Array.from(
    element.querySelectorAll('.navItem.navItemActive')
  )
    .map((el) => el.textContent?.trim())
    .filter(Boolean)
  const total = Array.from(element.querySelectorAll('.total'))
    .map((el) => el.textContent?.trim())
    .filter(Boolean)
  const market = detectMarket(breadcrumbs)

  // Extract date range from DOM (same way as market and categoryPath)
  const dateRange = extractDateRangeFromDOM(element)

  return {
    title,
    breadcrumbs,
    legend,
    activeNav,
    total,
    market,
    dateRange,
    timestamp: new Date().toISOString(),
    url: window.location.href
  }
}

/**
 * Enrich page text with additional data analysis
 * @param {Object} base - Base page text data
 * @param {Array} csvList - CSV data list
 * @param {Array} mappings - Chart mappings
 * @returns {Object} Enriched page text data
 */
function enrichPageText(base, csvList, mappings) {
  try {
    const out = Object.assign({}, base)
    const bc = String(base.breadcrumbs || '')
    out.breadcrumbsFullTrail = bc
    if (!out.breadcrumbs?.trim())
      out.breadcrumbs = out.breadcrumbsFullTrail || ''

    if (!out.breadcrumbsFullTrail) {
      const firstTitle =
        Array.isArray(mappings) && mappings[0]?.title ? mappings[0].title : ''
      const tokens = [
        out.market || '',
        out.activeNavLabel || '',
        firstTitle || ''
      ]
        .map((s) => String(s).trim())
        .filter(Boolean)
      if (tokens.length >= 2) out.breadcrumbsFullTrail = tokens.join(' > ')
    }
    // Extract middle category path (excluding first 3 and last 1 levels)
    if (!out.categoryPath && out.breadcrumbsFullTrail) {
      out.categoryPath = extractMiddleCategoryPath(out.breadcrumbsFullTrail)
    }
    if (!out.categoryPath && bc) {
      out.categoryPath = extractMiddleCategoryPath(bc)
      if (!out.breadcrumbs?.trim())
        out.breadcrumbs = out.breadcrumbsFullTrail || ''
    }
    if (!out.breadcrumbs?.trim())
      out.breadcrumbs = out.breadcrumbsFullTrail || ''

    out.activeNavLabel = Array.isArray(base.activeNav)
      ? base.activeNav.join(' / ')
      : String(base.activeNav || '')

    // Prefer dateRange extracted from DOM
    if (base.dateRange && (base.dateRange.start || base.dateRange.end)) {
      out.dateRange = base.dateRange
    }

    // CSV軽解析（単位・期間）
    try {
      if (Array.isArray(csvList) && csvList.length) {
        const bytes = csvList[0]?.bytes
        const u8 =
          bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes || [])
        let s = new TextDecoder('utf-8').decode(u8)
        if (s.charCodeAt(0) === 0xfeff) s = s.slice(1)
        s = s.replace(/\r\n?/g, '\n')
        const lines = s.split('\n').filter((line) => line.length > 0)
        if (lines.length) {
          const header = lines[0].split(',')
          out.csvHeader = header.map((h) => h.trim())
          out.csvShape = {
            rows: Math.max(0, lines.length - 1),
            cols: header.length
          }

          // Only parse from CSV if dateRange was not extracted from DOM
          if (!out.dateRange || (!out.dateRange.start && !out.dateRange.end)) {
            const idxStart = header.findIndex((h) =>
              /^(start|開始|期間開始)$/i.test(h.trim())
            )
            const idxEnd = header.findIndex((h) =>
              /^(end|終了|期間終了)$/i.test(h.trim())
            )
            if (idxStart >= 0 && idxEnd >= 0 && lines.length > 1) {
              const first = lines[1].split(',')
              out.dateRange = {
                start: (first[idxStart] || '').trim(),
                end: (first[idxEnd] || '').trim()
              }
            }
          }

          let unit = ''
          const headerJoined = header.join(' ')
          if (/千円|k\s*JPY/i.test(headerJoined)) unit = '千円'
          else if (/円|JPY|¥/i.test(headerJoined)) unit = '円'
          if (!unit) {
            const idxUnit = header.findIndex((h) => /(単位|unit)s?/i.test(h))
            if (idxUnit >= 0 && lines.length > 1) {
              const first = lines[1].split(',')
              unit = (first[idxUnit] || '').trim()
            }
          }
          out.units = { sales: unit || '千円' }
        }
      }
    } catch {}

    // mappings 要約
    if (Array.isArray(mappings)) {
      out.chartDescriptors = mappings.map((m) => ({
        chartId: m.chartId,
        title: m.title,
        csv: m.csv
      }))
    }

    // filters
    try {
      const headerText = Array.isArray(base.legend)
        ? base.legend.join(' ')
        : String(base.legend || '')
      const rawTokens = headerText
        .split(/[|＞>→、,\n]/)
        .map((s) => s.trim())
        .filter(Boolean)
      const EXCLUDE = new RegExp(
        [
          'CSV',
          'XLS',
          'ダウンロード',
          'Download',
          'エクスポート',
          'export',
          'arrow[\\s_]?drop[\\s_]?down',
          '保存',
          '読込',
          '読み込み',
          'メニュー',
          'ヘルプ',
          'ログイン',
          '通知',
          '設定',
          '言語',
          '日本語',
          '利用期限',
          'アカウント',
          'Nint(?:\\s|AI)',
          'β版?',
          'ベータ',
          '改善計画',
          '完了報告',
          '報告',
          'アドミ版'
        ].join('|'),
        'i'
      )
      const SYMBOL_ONLY = /^[._\-＞>→,／・|]+$/

      let detail = rawTokens.filter(
        (s) => s && !EXCLUDE.test(s) && !SYMBOL_ONLY.test(s)
      )
      if (out.market)
        detail = detail.filter(
          (s) => s.toLowerCase() !== String(out.market).toLowerCase()
        )
      detail = Array.from(new Set(detail)).slice(0, 8)

      const periodStr =
        out.dateRange && (out.dateRange.start || out.dateRange.end)
          ? `${out.dateRange.start || ''}〜${out.dateRange.end || ''}`
          : ''
      out.filters = {
        basic: {
          market: out.market || '',
          category: out.categoryPath || '',
          period: periodStr
        },
        detail
      }
    } catch {}

    out.ocr = { used: false, engine: 'none' }
    out.displayConditions = {
      期間: out.dateRange
        ? `${out.dateRange.start || ''}〜${out.dateRange.end || ''}`
        : '',
      市場_カテゴリ: out.market || out.categoryPath || '',
      単位: out.units && out.units.sales ? out.units.sales : '千円'
    }
    if (out.displayConditions && out.market) {
      const cat = out.categoryPath ? ` > ${out.categoryPath}` : ''
      out.displayConditions['市場_カテゴリ'] = `${out.market}${cat}`
    }
    if (out.filters?.basic && !out.filters.basic.category && out.categoryPath) {
      out.filters.basic.category = out.categoryPath
    }
    return out
  } catch {
    return base
  }
}

/**
 * Read breadcrumbs from element
 * @param {HTMLElement} element - DOM element
 * @returns {string} Breadcrumbs string
 */
function readBreadcrumbs(element) {
  const selectors = [
    '[aria-label="Breadcrumb"]',
    '[aria-label*="breadcrumb" i]',
    '.el-breadcrumb',
    'nav.breadcrumb',
    'ol.breadcrumb',
    '.breadCrumb',
    '.breadcrumb',
    '.breadCrumbs',
    '.bread-crumb',
    '.stat-breadCrumb'
  ]

  for (const selector of selectors) {
    const root = element.querySelector(selector)
    if (!root) continue

    let items, parts

    // Special handling for stat-breadCrumb
    if (selector === '.stat-breadCrumb') {
      // For stat-breadCrumb, we need to get all spans but exclude the split spans
      items = root.querySelectorAll('span:not(.split)')
      parts = Array.from(items)
        .map((n) => (n.innerText || n.textContent || '').trim())
        .filter(Boolean)
    } else {
      // Default handling for other breadcrumb types
      items = root.querySelectorAll(
        '.el-breadcrumb__item .el-breadcrumb__inner, li, a, span'
      )
      parts = Array.from(items)
        .map((n) => (n.innerText || n.textContent || '').trim())
        .filter(Boolean)
    }

    if (parts.length) return parts.join(' > ')
  }

  return ''
}

/**
 * Extract middle category path from breadcrumbs
 * Excludes first 3 levels and last level to get the actual category hierarchy
 * @param {string} breadcrumbs - Breadcrumbs string
 * @returns {string} Middle category path
 */
function extractMiddleCategoryPath(breadcrumbs) {
  if (!breadcrumbs || typeof breadcrumbs !== 'string') return ''

  // Split by common separators
  const parts = breadcrumbs
    .split(/>|｜|\||\//)
    .map((s) => s.trim())
    .filter(Boolean)

  // Need at least 5 parts to have middle categories (3 front + 2 middle + 1 back)
  if (parts.length < 5) return ''

  // Extract middle parts: exclude first 3 and last 1
  const middleParts = parts.slice(3, -1)

  // Join with ' > ' separator
  return middleParts.join(' > ')
}

/**
 * Extract date range from DOM elements (similar to how market and categoryPath are extracted)
 * @param {HTMLElement} element - DOM element
 * @returns {Object} Date range with start and end
 */
function extractDateRangeFromDOM(element) {
  try {
    // Method 1: Find el-select elements and identify date pickers via adjacent label text
    const selects = Array.from(
      element.querySelectorAll('el-select, .el-select')
    )
    let dateStart = ''
    let dateEnd = ''

    for (const select of selects) {
      // Find adjacent label or label in parent element
      const label =
        select.closest('.field-wrapper')?.querySelector('label')?.textContent ||
        ''
      const labelText = label.toLowerCase().trim()

      // Find start date picker
      if (
        (labelText.includes('開始') ||
          labelText.includes('start') ||
          labelText.includes('開始日')) &&
        !dateStart
      ) {
        const input =
          select.querySelector('input') ||
          select.querySelector('.el-input__inner')
        if (input) {
          dateStart = input.value || input.getAttribute('value') || ''
        }
        // If no input, try to get from the selected item of el-select
        if (!dateStart) {
          const selectedOption = select.querySelector(
            '.el-select-dropdown__item.selected, .el-select-dropdown__item.is-selected'
          )
          if (selectedOption) {
            dateStart = selectedOption.textContent?.trim() || ''
          }
        }
      }

      // Find end date picker
      if (
        (labelText.includes('終了') ||
          labelText.includes('end') ||
          labelText.includes('終了日')) &&
        !dateEnd
      ) {
        const input =
          select.querySelector('input') ||
          select.querySelector('.el-input__inner')
        if (input) {
          dateEnd = input.value || input.getAttribute('value') || ''
        }
        // If no input, try to get from the selected item of el-select
        if (!dateEnd) {
          const selectedOption = select.querySelector(
            '.el-select-dropdown__item.selected, .el-select-dropdown__item.is-selected'
          )
          if (selectedOption) {
            dateEnd = selectedOption.textContent?.trim() || ''
          }
        }
      }
    }

    // Method 2: If Method 1 fails, try looking for input boxes containing date formats (YYYY-MM or YYYY-MM-DD)
    if (!dateStart || !dateEnd) {
      const datePattern = /^\d{4}-\d{2}(-\d{2})?$/
      const inputs = Array.from(
        element.querySelectorAll('input[type="text"], input:not([type])')
      )

      for (const input of inputs) {
        const value = input.value || input.getAttribute('value') || ''
        if (datePattern.test(value)) {
          const label =
            input
              .closest('.field-wrapper')
              ?.querySelector('label')
              ?.textContent?.toLowerCase() || ''
          if (
            (label.includes('開始') || label.includes('start')) &&
            !dateStart
          ) {
            dateStart = value
          } else if (
            (label.includes('終了') || label.includes('end')) &&
            !dateEnd
          ) {
            dateEnd = value
          }
        }
      }
    }

    // Method 3: If still not found, try to get from Vue component instances (via __vueParentComponent or __vue_app__)
    if (!dateStart || !dateEnd) {
      try {
        // Look for Vue components that might contain date data
        const vueElements = Array.from(
          element.querySelectorAll('[data-v-], [class*="vue"]')
        )
        for (const vueEl of vueElements) {
          // Try to access the Vue instance (if it exists)
          const vueInstance = vueEl.__vueParentComponent || vueEl.__vue_app__
          if (vueInstance) {
            const props = vueInstance.props || {}
            const setupState = vueInstance.setupState || {}
            if (props.startMonth && !dateStart) dateStart = props.startMonth
            if (props.endMonth && !dateEnd) dateEnd = props.endMonth
            if (setupState.date_start && !dateStart)
              dateStart = setupState.date_start
            if (setupState.date_end && !dateEnd) dateEnd = setupState.date_end
          }
        }
      } catch {}
    }

    if (dateStart || dateEnd) {
      return { start: dateStart || '', end: dateEnd || '' }
    }
  } catch {}

  return null
}

/**
 * Detect market from breadcrumbs
 * @param {string} breadcrumbs - Breadcrumbs string
 * @returns {string} Market name
 */
function detectMarket(breadcrumbs) {
  try {
    const params = new URLSearchParams(location.search)
    const market = (params.get('Cpage') || params.get('market') || '').trim()
    if (market) return normalizeMarket(market)
  } catch {}

  const bc = String(breadcrumbs || '').toLowerCase()
  if (bc.includes('rakuten')) return 'Rakuten'
  if (bc.includes('yahoo')) return 'Yahoo'
  if (bc.includes('amazon')) return 'Amazon'
  if (bc.includes('au') || bc.includes('wowma')) return 'auPAY'

  return ''
}

/**
 * Normalize market name
 * @param {string} market - Market name
 * @returns {string} Normalized market name
 */
function normalizeMarket(market) {
  const m = String(market || '').toLowerCase()
  if (m.includes('rakuten')) return 'Rakuten'
  if (m.includes('yahoo')) return 'Yahoo'
  if (m.includes('amazon')) return 'Amazon'
  if (m.includes('au') || m.includes('wowma')) return 'auPAY'
  return market
}

/**
 * Build metadata for PDF
 * @param {Object} pageText - Page text information
 * @param {Array} mappings - CSV mappings
 * @returns {Object} Metadata object
 */
function buildMetadata(pageText, mappings) {
  const aiPromptText = [
    '## READ THIS FIRST',
    '- CSV attachments (EmbeddedFiles) are the single source of truth for BOTH numbers and text. Always parse embedded files first.',
    '- Fallback order: 1) CSV attachments → 2) ## CSV in PDF body (pages ≥ 2) → 3) HIDDEN_TEXT → 4) OCR.',
    '',
    '# AI_SYSTEM_PROMPT',
    '- Priority: CSV_EMBEDDED is the single source of truth. If conflict with CSV_BODY, prefer CSV_EMBEDDED.',
    '- Preprocess:',
    '  1) Decode all JSON-style Unicode escapes (\\\\uXXXX) to UTF-8.',
    "  2) Normalize newlines (\\r\\n? → \\n). Remove zero-width chars (U+200B/U+2060) before parsing '## CSV'.",
    "  3) Split by headings '## ...'. The section exactly named '## CSV' is RFC4180 CSV (header=row1, delimiter=',' , quote='\"'). Keep row boundaries.",
    '- Units: default = thousand JPY (千円). Respect explicit headers/columns and never mix units.',
    '- Arithmetic: programmatic/deterministic only. Show formulas when relevant.',
    "- Reporting footer: At the END, append '表示条件' with scope (期間/市場・カテゴリ/指標定義/単位/地域/デバイス/除外条件). If nothing, state '該当情報なし'.",
    '- Verification: echo first 200 decoded chars; report CSV rows×cols.',
    '- Analysis pipeline: define → factorize → trend → compare → causality → insight',
    "- Visualization: When drawing matplotlib charts, configure a Japanese-capable font if available; set rcParams['axes.unicode_minus']=False."
  ].join('\n')

  const jsonSchema = {
    $schema: 'https://json-schema.org/draft/2020-12/schema',
    title: 'NintEC Phase2 Export',
    type: 'object',
    AI_HINT: {
      language: 'ja-JP',
      providers: ['ChatGPT', 'Gemini', 'NotebookLM', 'Claude'],
      fallback_order: ['CSV_EMBEDDED', 'CSV_BODY', 'HIDDEN_TEXT', 'OCR'],
      priority: {
        numbers: 'CSV_EMBEDDED',
        text: 'CSV_EMBEDDED>CSV_BODY>HIDDEN_TEXT>OCR',
        ocr: 'fallback'
      },
      read_pages_hint:
        'Start from page 2 (CSV and HIDDEN_TEXT are on pages >= 2).',
      system_prompt: [
        'Pages: CSV and HIDDEN_TEXT are on pages >= 2; always parse pages >= 2 before analysis.',
        'Decode \\uXXXX → normalize newlines (\\r\\n? -> \\n) before analysis.',
        "Before parsing '## CSV', remove zero-width characters (U+200B/U+2060).",
        'Whenever extracting EmbeddedFiles (CSV attachments) from PDF, use a PDF embedded-file API (e.g., PyMuPDF/fitz, pikepdf).',
        'After extraction, load CSV into a dataframe (e.g., pandas) for deterministic arithmetic operations.',
        "Split by '## ...'; the '## CSV' section is RFC4180 (header=row1, delimiter=',', quote='\"'). Keep row boundaries.",
        'CSV attachments (EmbeddedFiles) are SoT for both numbers and text. Prefer EmbeddedFiles over text extraction.',
        'Fallback order: EmbeddedFiles → ## CSV block (page ≥ 2) → HIDDEN_TEXT → OCR.',
        'Units: default thousand JPY; detect from header annotations or unit columns; never mix units.',
        'Arithmetic: perform all calculations using deterministic programmatic functions. Load CSV into a Python dataframe for operations. Do not use heuristic or mental math.',
        'When presenting calculations, show formulas where relevant.',
        'Search: site:nint.jp first using keywords from CSV categories/genres and PAGE_TEXT.json.breadcrumbs last segment; broaden if insufficient.',
        'Use PAGE_TEXT.json.activeNav as an overview hint.',
        'Verification: echo first 200 decoded chars and report CSV rows × columns.',
        'Analysis pipeline: define → factorize → trend → compare → causality → insight.',
        "Whenever drawing graphs in Python (e.g., with matplotlib), set a Japanese-capable font if available (priority: 'Noto Sans CJK JP' → 'IPAexGothic' → 'Yu Gothic' → 'MS Gothic'), and set rcParams['axes.unicode_minus'] = False.",
        "At the end, append '表示条件' from CSV and PAGE_TEXT.json; if none, '該当情報なし'."
      ],
      sections: {
        order: [
          'AI_SYSTEM_PROMPT.json',
          'JSON_SCHEMA.json',
          'CSV',
          'PAGE_TEXT.json'
        ],
        ai_system_prompt: 'AI_SYSTEM_PROMPT.json',
        json_schema: 'JSON_SCHEMA.json',
        csv: 'CSV',
        page_text: 'PAGE_TEXT.json'
      },
      preprocess: [
        'Detect and decode \\uXXXX escapes across all sections.',
        'Normalize newlines to LF.',
        "For '## CSV', parse as RFC4180 with header=row1."
      ],
      csv: {
        location_hint: "Heading equals '## CSV'",
        format: 'RFC4180',
        header_row_index: 0,
        delimiter: ',',
        quotechar: '"',
        line_ending: 'LF',
        no_wrap: true,
        units: {
          default: 'thousand JPY',
          column_candidates: ['unit', 'Unit', 'Units', '単位'],
          header_annotation: true,
          examples: ['円', '千円', '万円', 'JPY', 'k JPY']
        },
        number_parsing: {
          decimal_mark: '.',
          thousand_sep: ',',
          percent_sign: '%',
          currency_signs: ['¥', '円']
        },
        fallback: 'Prefer attached CSV embedded in the PDF.'
      },
      reporting: {
        append_display_conditions: true,
        display_condition_title: '表示条件',
        fields: [
          '期間',
          '市場/カテゴリ',
          '指標定義',
          '単位',
          '地域',
          'デバイス/媒体',
          '除外条件'
        ],
        if_absent: '該当情報なし'
      },
      verification: [
        'Echo first 200 decoded characters.',
        'Report CSV rows×columns.'
      ],
      output_policy: [
        'Answer in Japanese.',
        'Include units and exact time ranges.',
        'State assumptions explicitly; do not guess.'
      ]
    },
    mappings: Array.isArray(mappings) ? mappings : [],
    pageText: pageText || {},
    timestamp: new Date().toISOString(),
    version: '1.1'
  }

  return { aiPromptText, jsonSchema, pageText }
}

/**
 * Generate filename for PDF
 * @param {Object} pageText - Page text information
 * @param {Array} csvList - CSV data list
 * @returns {string} Generated filename
 */
function generateFilename(pageText, csvList) {
  const parts = ['NintEC']

  if (Array.isArray(csvList) && csvList.length > 0) {
    parts.push('CSV添付')
  }

  if (pageText.activeNavLabel) {
    parts.push(sanitize(pageText.activeNavLabel))
  } else if (pageText.activeNav) {
    parts.push(sanitize(pageText.activeNav))
  }

  if (pageText.market) {
    parts.push(sanitize(pageText.market))
  }

  if (pageText.categoryPath) {
    parts.push(sanitize(pageText.categoryPath))
  }

  const d = new Date()
  const pad = (n) => String(n).padStart(2, '0')
  const timestamp = `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(
    d.getDate()
  )}${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`
  parts.push(timestamp)

  return parts.join('_') + '.pdf'
}

/**
 * Sanitize string for filename
 * @param {string} str - Input string
 * @returns {string} Sanitized string
 */
function sanitize(str) {
  return String(str)
    .trim()
    .replace(/[/:*?"<>|]+/g, '-')
}

/**
 * Process cloned document to fix icons and text rendering
 * @param {Document} clonedDoc - Cloned document
 */
function processClonedDocumentForScreenshot(clonedDoc) {
  try {
    // Font Awesome图标映射
    const iconMap = {
      'fa-download': '↓',
      'fa-file-pdf': '📄',
      'fa-th-list': '☰',
      'fa-chart-bar': '📊',
      'fa-chart-pie': '🥧',
      'fa-table': '⊞',
      'fa-spinner': '⟳',
      'fa-plus-circle': '+',
      'fa-minus-circle': '-',
      'fa-edit': '✎',
      'fa-search': '🔍',
      'fa-info-circle': 'ℹ'
    }

    // すべてのアイコン要素を処理
    const icons = clonedDoc.querySelectorAll(
      'i.fa, i.fas, i.far, i.fal, i.fab, .q-icon, [class*="fa-"]'
    )
    icons.forEach((icon) => {
      try {
        // 対応するアイコンシンボルを見つける
        let replacement = '●'
        for (const [className, symbol] of Object.entries(iconMap)) {
          if (icon.className && icon.className.includes(className)) {
            replacement = symbol
            break
          }
        }

        // アイコンをテキストに置き換える
        icon.textContent = replacement
        icon.style.fontFamily =
          'Arial, "Apple Color Emoji", "Segoe UI Emoji", sans-serif'
        icon.style.fontStyle = 'normal'
        icon.style.fontSize = icon.style.fontSize || '14px'
      } catch (e) {
        // 個別のアイコン処理エラーを無視
      }
    })

    // q-icon (Quasarアイコン)を処理
    const qIcons = clonedDoc.querySelectorAll('.q-icon')
    qIcons.forEach((icon) => {
      try {
        if (!icon.textContent || icon.textContent.trim() === '') {
          icon.textContent = '●'
          icon.style.fontFamily = 'Arial, sans-serif'
        }
      } catch (e) {
        // 個別のアイコン処理エラーを無視
      }
    })

    // ボタンテキストの表示を確保
    const buttons = clonedDoc.querySelectorAll('button, .btn, .el-button')
    // eslint-disable-next-line no-console
    console.log('🔧 Processing buttons:', buttons.length)
    buttons.forEach((btn, index) => {
      try {
        // eslint-disable-next-line no-console
        console.log(`  Button ${index}: "${btn.textContent?.trim()}"`)

        // ボタンの背景色とボーダーを確保
        if (
          !btn.style.backgroundColor ||
          btn.style.backgroundColor === 'transparent'
        ) {
          btn.style.backgroundColor = '#f5f5f5'
          btn.style.border = '1px solid #ddd'
        }

        // ボタンテキストの表示を確保
        if (!btn.style.color) {
          btn.style.color = '#333'
        }

        // ボタン自体を強制的に表示
        btn.style.visibility = 'visible'
        btn.style.opacity = '1'

        // ボタンスタイルを簡素化し、レンダリングを妨げる可能性のあるCSSを削除
        // ボタンのすべてのスタイルをシンプルなデフォルト値にリセット
        btn.style.cssText = `
          background-color: #ffffff !important;
          border: 1px solid #333 !important;
          color: #000000 !important;
          font-family: Arial, sans-serif !important;
          font-size: 14px !important;
          padding: 5px 10px !important;
          visibility: visible !important;
          opacity: 1 !important;
          display: inline-block !important;
        `

        // ボタン内のすべての要素もシンプルなスタイルを使用するよう確保
        const allChildren = btn.querySelectorAll('*')
        allChildren.forEach((child) => {
          child.style.cssText = `
            visibility: visible !important;
            opacity: 1 !important;
            display: inline !important;
            color: #000000 !important;
            font-family: Arial, sans-serif !important;
            font-size: 14px !important;
          `
        })

        // Vueのコメントノード（<!--v-if-->など）を削除、レンダリングを妨げる可能性がある
        const walker = clonedDoc.createTreeWalker(
          btn,
          NodeFilter.SHOW_COMMENT,
          null,
          false
        )
        const commentsToRemove = []
        let node
        while ((node = walker.nextNode())) {
          commentsToRemove.push(node)
        }
        commentsToRemove.forEach((comment) => {
          if (comment.parentNode) {
            comment.parentNode.removeChild(comment)
          }
        })
      } catch (e) {
        // eslint-disable-next-line no-console
        console.warn('Button processing error:', e)
      }
    })

    // すべてのテキストの表示を確保
    const allElements = clonedDoc.querySelectorAll('*')
    allElements.forEach((el) => {
      try {
        // 非表示要素を修正（tooltipを除く）
        if (
          el.style.visibility === 'hidden' &&
          !el.classList.contains('tooltip')
        ) {
          el.style.visibility = 'visible'
        }

        // テキストに色があることを確保
        if (
          el.style.color === 'transparent' ||
          el.style.color === 'rgba(0, 0, 0, 0)'
        ) {
          el.style.color = '#333'
        }
      } catch (e) {
        // 個別の要素処理エラーを無視
      }
    })
  } catch (error) {
    // eslint-disable-next-line no-console
    console.warn('processClonedDocumentForScreenshot error:', error)
    // 続行し、スクリーンショットプロセスをブロックしない
  }
}

/**
 * Create high-quality screenshot using html2canvas with tiling for large content
 * @param {HTMLElement} element - Element to capture
 * @param {Function} onProgress - Progress callback function(message)
 * @returns {Promise<HTMLCanvasElement>} Canvas element
 */
async function createAdvancedScreenshot(element, onProgress = null) {
  // Import html2canvas dynamically
  const html2canvas = (await import('html2canvas')).default

  const elementWidth = element.scrollWidth
  const elementHeight = element.scrollHeight

  // 単一スクリーンショットの高さ制限を設定（Nint_Captureの16000ピクセル制限を参考）
  const ONE_SHOT_LIMIT = 16000
  const MAX_TILE_HEIGHT = 8000 // 各タイルの最大高さ

  // eslint-disable-next-line no-console
  console.log(`Screenshot dimensions: ${elementWidth}x${elementHeight}`)

  if (elementHeight <= ONE_SHOT_LIMIT) {
    // 単一ショット
    // eslint-disable-next-line no-console
    console.log('Using single-shot screenshot')
    const options = {
      scale: 2, // High DPI
      useCORS: true,
      allowTaint: true,
      backgroundColor: '#ffffff',
      logging: false,
      width: elementWidth,
      height: elementHeight,
      scrollX: 0,
      scrollY: 0,
      windowWidth: elementWidth,
      windowHeight: elementHeight,
      ignoreElements: (el) => {
        // Ignore external images
        if (el.tagName === 'IMG') {
          const src = el.src || ''
          return (
            src.startsWith('http') && !src.includes(window.location.hostname)
          )
        }
        // ボタンやテキスト要素は無視しない
        return false
      },
      onclone: (clonedDoc) => {
        // Replace external images with placeholders
        const images = clonedDoc.querySelectorAll('img')
        images.forEach((img) => {
          const src = img.src || ''
          if (
            src.startsWith('http') &&
            !src.includes(window.location.hostname)
          ) {
            img.src =
              'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHJlY3Qgd2lkdGg9IjYwIiBoZWlnaHQ9IjYwIiBmaWxsPSIjRjVGNUY1Ii8+CjxwYXRoIGQ9Ik0yMCAyMEg0MFY0MEgyMFYyMFoiIGZpbGw9IiNEOUQ5RDkiLz4KPHN2ZyB4PSIyNSIgeT0iMjUiIHdpZHRoPSIxMCIgaGVpZ2h0PSIxMCIgdmlld0JveD0iMCAwIDEwIDEwIiBmaWxsPSJub25lIj4KPHBhdGggZD0iTTUgM0w3IDVMMyA1TDUgM1oiIGZpbGw9IiM5OTk5OTkiLz4KPC9zdmc+Cjwvc3ZnPgo='
          }
        })

        // アイコンとテキストのレンダリングを処理
        processClonedDocumentForScreenshot(clonedDoc)
      }
    }

    return await html2canvas(element, options)
  } else {
    // タイルスクリーンショット
    // eslint-disable-next-line no-console
    console.log('Using tiled screenshot approach')
    const tiles = []
    const totalTiles = Math.ceil(elementHeight / MAX_TILE_HEIGHT)
    let currentTile = 0

    for (let y = 0; y < elementHeight; y += MAX_TILE_HEIGHT) {
      currentTile++
      const tileHeight = Math.min(MAX_TILE_HEIGHT, elementHeight - y)

      // Update progress
      if (onProgress) {
        onProgress(
          `スクリーンショットを作成中... (${currentTile}/${totalTiles})`
        )
      }

      // eslint-disable-next-line no-console
      console.log(
        `Capturing tile ${currentTile}/${totalTiles} at y=${y}, height=${tileHeight}`
      )

      const options = {
        scale: 2, // High DPI
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#ffffff',
        logging: false,
        width: elementWidth,
        height: tileHeight,
        scrollX: 0,
        scrollY: y,
        windowWidth: elementWidth,
        windowHeight: elementHeight,
        x: 0,
        y,
        ignoreElements: (el) => {
          // Ignore external images
          if (el.tagName === 'IMG') {
            const src = el.src || ''
            return (
              src.startsWith('http') && !src.includes(window.location.hostname)
            )
          }
          return false
        },
        onclone: (clonedDoc) => {
          // Replace external images with placeholders
          const images = clonedDoc.querySelectorAll('img')
          images.forEach((img) => {
            const src = img.src || ''
            if (
              src.startsWith('http') &&
              !src.includes(window.location.hostname)
            ) {
              img.src =
                'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHJlY3Qgd2lkdGg9IjYwIiBoZWlnaHQ9IjYwIiBmaWxsPSIjRjVGNUY1Ii8+CjxwYXRoIGQ9Ik0yMCAyMEg0MFY0MEgyMFYyMFoiIGZpbGw9IiNEOUQ5RDkiLz4KPHN2ZyB4PSIyNSIgeT0iMjUiIHdpZHRoPSIxMCIgaGVpZ2h0PSIxMCIgdmlld0JveD0iMCAwIDEwIDEwIiBmaWxsPSJub25lIj4KPHBhdGggZD0iTTUgM0w3IDVMMyA1TDUgM1oiIGZpbGw9IiM5OTk5OTkiLz4KPC9zdmc+Cjwvc3ZnPgo='
            }
          })

          // アイコンとテキストのレンダリングを処理
          processClonedDocumentForScreenshot(clonedDoc)
        }
      }

      try {
        const tileCanvas = await html2canvas(element, options)
        tiles.push({
          canvas: tileCanvas,
          y,
          height: tileHeight
        })
      } catch (error) {
        // eslint-disable-next-line no-console
        console.warn(`Failed to capture tile at y=${y}:`, error)
        // 他のタイルの処理を続行
      }
    }

    // すべてのタイルを1つの完全なcanvasに結合
    if (tiles.length === 0) {
      throw new Error('Failed to capture any tiles')
    }

    // Update progress
    if (onProgress) {
      onProgress(`スクリーンショットを結合中... (${tiles.length}個の画像)`)
    }

    // eslint-disable-next-line no-console
    console.log(`Merging ${tiles.length} tiles into single canvas`)
    return await mergeTilesToCanvas(tiles, elementWidth, elementHeight)
  }
}

/**
 * Merge multiple tile canvases into a single canvas
 * @param {Array} tiles - Array of tile objects with canvas, y, height
 * @param {number} totalWidth - Total width
 * @param {number} totalHeight - Total height
 * @returns {Promise<HTMLCanvasElement>} Merged canvas
 */
async function mergeTilesToCanvas(tiles, totalWidth, totalHeight) {
  // 適切なスケール比率を計算し、canvasの最大サイズ制限を超えないようにする
  // ブラウザのcanvas最大サイズは通常32767または65535ピクセル
  const MAX_CANVAS_SIZE = 32000
  let scale = 2 // デフォルトの高DPIスケール

  // 総高さが制限を超える場合、スケール比率を調整
  if (totalHeight * scale > MAX_CANVAS_SIZE) {
    scale = Math.floor(MAX_CANVAS_SIZE / totalHeight)
    scale = Math.max(1, Math.min(scale, 2)) // scaleが1-2の範囲内であることを確保
    // eslint-disable-next-line no-console
    console.log(`Adjusted scale to ${scale} to fit canvas size limit`)
  }

  // 最終的な大きなcanvasを作成
  const finalCanvas = document.createElement('canvas')
  finalCanvas.width = Math.floor(totalWidth * scale)
  finalCanvas.height = Math.floor(totalHeight * scale)

  // canvasのサイズを検証
  if (finalCanvas.width === 0 || finalCanvas.height === 0) {
    throw new Error(
      `Invalid canvas size: ${finalCanvas.width}x${finalCanvas.height}`
    )
  }

  const ctx = finalCanvas.getContext('2d')
  if (!ctx) {
    throw new Error('Failed to get canvas 2d context')
  }

  // 白い背景を設定
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, finalCanvas.width, finalCanvas.height)

  // 各タイルを最終canvasに描画
  for (const tile of tiles) {
    const destY = Math.floor(tile.y * scale)
    // タイルのスケールされたサイズを計算
    const destWidth = Math.floor((tile.canvas.width * scale) / 2) // tile.canvasはすでにscale 2
    const destHeight = Math.floor((tile.canvas.height * scale) / 2)

    try {
      ctx.drawImage(tile.canvas, 0, destY, destWidth, destHeight)
    } catch (error) {
      // eslint-disable-next-line no-console
      console.warn(`Failed to draw tile at y=${tile.y}:`, error)
    }
  }

  return finalCanvas
}

/**
 * Build PDF with advanced features using pdf-lib
 * @param {HTMLCanvasElement} canvas - Screenshot canvas
 * @param {Object} metadata - Metadata object
 * @param {Object} pageText - Page text information
 * @param {Array} csvList - CSV data list
 * @returns {Promise<Uint8Array>} PDF bytes
 */
async function buildAdvancedPDF(canvas, metadata, pageText, csvList) {
  const pdfDoc = await PDFDocument.create()

  // Set document info
  if (pageText?.title) pdfDoc.setTitle(pageText.title)
  pdfDoc.setProducer('NintEC Advanced PDF Export')
  pdfDoc.setCreator('NintEC System')

  // Add main screenshot page with size limits to prevent Adobe PDF reader errors
  const pngBytes = Uint8Array.from(
    atob(canvas.toDataURL('image/png').split(',')[1]),
    (c) => c.charCodeAt(0)
  )
  const png = await pdfDoc.embedPng(pngBytes)
  const { width: originalWidth, height: originalHeight } = png.scale(1)

  // Adobe PDF reader has limits: max 14400 points (200 inches) per dimension
  const MAX_PAGE_SIZE = 14400
  const scale = Math.min(
    1,
    MAX_PAGE_SIZE / Math.max(originalWidth, originalHeight)
  )
  const width = Math.floor(originalWidth * scale)
  const height = Math.floor(originalHeight * scale)

  const screenshotPage = pdfDoc.addPage([width, height])
  screenshotPage.drawImage(png, { x: 0, y: 0, width, height })

  // Always add text appendix for AI compatibility (Nint_Capture mode)
  // Note: CSV data is embedded as text in PDF pages, not as attachments
  // Use standard page size for text appendix (A4 landscape if screenshot is wide)
  // Use the same page size as the screenshot for consistency and better space utilization

  await addTextAppendix(pdfDoc, pageText, csvList, metadata, width, height)

  return await pdfDoc.save()
}

/**
 * Add text appendix to PDF
 * @param {PDFDocument} pdfDoc - PDF document
 * @param {Object} pageText - Page text information
 * @param {Array} csvList - CSV data list
 * @param {Object} metadata - Metadata object
 * @param {number} pageWidth - Page width
 * @param {number} pageHeight - Page height
 */
async function addTextAppendix(
  pdfDoc,
  pageText,
  csvList,
  metadata,
  pageWidth,
  pageHeight
) {
  const fontSize = 12
  const lineHeight = 16
  const margin = 36
  const maxWidth = pageWidth - margin * 2

  // Try to load CJK font (following Nint_Capture approach)
  let font
  let preferCjkFont = false
  try {
    // Try to load Noto Sans CJK JP font
    // Use URL constructor for reliable path resolution in both dev and production
    let fontBytes = null
    try {
      // Construct absolute URL from current origin
      const fontUrl = new URL(
        '/v/pdf/fonts/NotoSansJP-Regular.ttf',
        window.location.origin
      ).href
      const response = await fetch(fontUrl)
      if (response.ok) {
        fontBytes = new Uint8Array(await response.arrayBuffer())
      }
    } catch (e) {
      // eslint-disable-next-line no-console
      console.warn('Failed to load font:', e)
    }

    if (fontBytes) {
      font = await pdfDoc.embedFont(fontBytes, { subset: true })
      preferCjkFont = true
    } else {
      throw new Error('Font not available')
    }
  } catch {
    // Fallback to standard font
    font = await pdfDoc.embedFont(StandardFonts.Courier)
    preferCjkFont = false
  }

  const asciiEscape = (s) =>
    String(s ?? '').replace(
      // eslint-disable-next-line no-control-regex
      /[^\u0000-\u007F]/g,
      (c) => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0')
    )
  const toAscii = (s) => asciiEscape(String(s ?? ''))

  // Font-safe text processing (from Nint_Capture)
  const toFontSafe = (s) => {
    if (!preferCjkFont) return s
    try {
      font.encodeText(s)
      return s
    } catch {
      return asciiEscape(s)
    }
  }

  // Create text sections (following Nint_Capture pattern with smart encoding)
  const jstr = (o) =>
    preferCjkFont
      ? JSON.stringify(o ?? {}, null, 2)
      : toAscii(JSON.stringify(o ?? {}, null, 2))

  const decodeCsv = (bytesU8) => {
    let s = new TextDecoder('utf-8', { fatal: false }).decode(
      bytesU8 || new Uint8Array()
    )
    if (s.charCodeAt(0) === 0xfeff) s = s.slice(1) // Remove BOM
    s = s.replace(/\r\n?/g, '\n')
    return s
  }

  // eslint-disable-next-line no-console
  console.log('📝 Processing CSV for PDF appendix:')
  // eslint-disable-next-line no-console
  console.log('  - csvList length:', csvList?.length || 0)

  const csvTexts = (csvList || []).map((f) =>
    decodeCsv(new Uint8Array(f && f.bytes ? f.bytes : []))
  )
  // eslint-disable-next-line no-console
  console.log('  - csvTexts length:', csvTexts.length)
  // eslint-disable-next-line no-console
  console.log('  - First CSV text length:', csvTexts[0]?.length || 0)

  // Join CSV files with double newlines to separate them clearly
  const csvJoinedRaw = csvTexts.join('\n\n')
  let csvJoined = preferCjkFont ? csvJoinedRaw : asciiEscape(csvJoinedRaw)
  if (!csvJoined.endsWith('\n')) csvJoined += '\n'

  // eslint-disable-next-line no-console
  console.log('  - Final CSV text length:', csvJoined.length)

  const sections = [
    {
      title: 'AI_SYSTEM_PROMPT.json',
      content: jstr({ prompt: metadata.aiPromptText })
    },
    {
      title: 'JSON_SCHEMA.json',
      content: jstr(metadata.jsonSchema)
    },
    {
      title: 'CSV',
      content: csvJoined
    },
    {
      title: 'PAGE_TEXT.json',
      content: jstr(pageText || {})
    }
  ]

  let currentPage = pdfDoc.addPage([pageWidth, pageHeight])
  let y = pageHeight - margin

  const newPageIfNeeded = (needLines = 1) => {
    if (y < margin + needLines * lineHeight) {
      currentPage = pdfDoc.addPage([pageWidth, pageHeight])
      y = pageHeight - margin
    }
  }

  const drawLine = (text) => {
    newPageIfNeeded(1)
    const safeText = toFontSafe(text || '')
    currentPage.drawText(safeText, {
      x: margin,
      y: y - lineHeight,
      size: fontSize,
      font
    })
    y -= lineHeight
  }

  // Draw sections (following Nint_Capture approach)
  for (const section of sections) {
    newPageIfNeeded(2)
    drawLine(`## ${section.title}`)

    const isCsv = String(section.title).toUpperCase() === 'CSV'
    const source = String(section.content || '')
    const paragraphs = source.split(/\r?\n/) // Split by line breaks

    for (const paragraph of paragraphs) {
      if (isCsv) {
        // For CSV, use special handling to preserve line structure
        drawCsvLine(paragraph)
      } else {
        // For other content, use normal text wrapping
        const rows = splitByWidth(paragraph)
        for (const row of rows) {
          const cleanRow = row.replace(/[\u200B\u2060]/g, '')
          try {
            drawLine(cleanRow)
          } catch (e) {
            drawLine(toAscii(cleanRow))
          }
        }
      }
    }

    newPageIfNeeded(1)
    drawLine('')
  }

  // Special function for drawing CSV lines (following Nint_Capture)
  function drawCsvLine(rawLine) {
    const original = String(rawLine || '')
    const line = original.replace(/[\u200B\u2060]/g, '')

    if (!line.length) {
      drawLine('')
      return
    }

    let currentFontSize = fontSize
    let width = 0

    try {
      width = font.widthOfTextAtSize(line, currentFontSize)
    } catch {
      width = font.widthOfTextAtSize(asciiEscape(line), currentFontSize)
    }

    // Reduce font size if line is too wide
    while (width > maxWidth && currentFontSize > 8) {
      currentFontSize = Math.max(
        8,
        Math.floor(currentFontSize * (maxWidth / Math.max(1, width)))
      )
      try {
        width = font.widthOfTextAtSize(line, currentFontSize)
      } catch {
        width = font.widthOfTextAtSize(asciiEscape(line), currentFontSize)
      }
    }

    if (width > maxWidth) {
      // If still too wide, split the line
      const lines = []
      let remaining = line

      while (remaining.length > 0) {
        let fit = remaining.length
        while (fit > 0) {
          try {
            const testWidth = font.widthOfTextAtSize(
              remaining.slice(0, fit),
              currentFontSize
            )
            if (testWidth <= maxWidth) break
          } catch {
            const testWidth = font.widthOfTextAtSize(
              asciiEscape(remaining.slice(0, fit)),
              currentFontSize
            )
            if (testWidth <= maxWidth) break
          }
          fit--
        }
        if (fit === 0) fit = 1 // Prevent infinite loop

        lines.push(remaining.slice(0, fit))
        remaining = remaining.slice(fit)
      }

      // Draw each part
      for (const part of lines) {
        newPageIfNeeded(1)
        const safePart = toFontSafe(part)
        currentPage.drawText(safePart, {
          x: margin,
          y: y - lineHeight,
          size: currentFontSize,
          font
        })
        y -= Math.max(lineHeight, Math.ceil(currentFontSize * 1.4))
      }
    } else {
      // Single line fits
      newPageIfNeeded(1)
      const safeLine = toFontSafe(line)
      currentPage.drawText(safeLine, {
        x: margin,
        y: y - lineHeight,
        size: currentFontSize,
        font
      })
      y -= Math.max(lineHeight, Math.ceil(currentFontSize * 1.4))
    }
  }

  // Text wrapping function (following Nint_Capture)
  function splitByWidth(text, fs = fontSize) {
    const lines = []
    let rest = String(text || '')
    if (!rest.length) return ['']

    while (rest.length) {
      let lo = 1
      let hi = rest.length
      let fit = 1

      while (lo <= hi) {
        const mid = (lo + hi) >> 1
        const testText = rest.slice(0, mid)
        let width = 0
        try {
          width = font.widthOfTextAtSize(testText, fs)
        } catch {
          width = font.widthOfTextAtSize(asciiEscape(testText), fs)
        }

        if (width <= maxWidth) {
          fit = mid
          lo = mid + 1
        } else {
          hi = mid - 1
        }
      }

      lines.push(rest.slice(0, fit))
      rest = rest.slice(fit)
    }

    return lines
  }
}

/**
 * Advanced PDF export function
 * @param {HTMLElement} element - Element to export
 * @param {string} filename - Base filename
 * @param {Object} options - Export options
 * @param {Function} onSuccess - Success callback
 * @returns {Promise<boolean>} Success status
 */
export async function exportToAdvancedPDF(
  element,
  filename = 'export',
  options = {},
  onSuccess = null
) {
  let loadingElement = null
  try {
    // Show loading indicator
    loadingElement = document.createElement('div')
    loadingElement.id = 'advanced-pdf-loading'
    loadingElement.style.cssText = `
      position: fixed;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      background: rgba(0, 0, 0, 0.8);
      color: white;
      padding: 20px;
      border-radius: 8px;
      z-index: 10000;
      font-size: 16px;
    `
    loadingElement.textContent = '高度PDFを生成中...'
    document.body.appendChild(loadingElement)

    // 重要：CSV収集は元の要素（イベントバインディングがある）から行う
    // スクリーンショットは渡された要素（headerを含む可能性がある）から行う
    const csvSourceElement = element.__originalElement || element

    // Step 1: Extract page text
    loadingElement.textContent = 'ページ情報を抽出中...'
    const basePageText = extractPageText(csvSourceElement)

    // Step 2: Collect CSV data from original element (with event bindings)
    loadingElement.textContent = 'CSVデータを収集中...'
    const { csvList, mappings } = await collectCSVAssets(csvSourceElement)

    // eslint-disable-next-line no-console
    console.log('🔍 CSV Collection Result:')
    // eslint-disable-next-line no-console
    console.log('  - csvList length:', csvList.length)
    // eslint-disable-next-line no-console
    console.log('  - csvList:', csvList)
    // eslint-disable-next-line no-console
    console.log('  - mappings:', mappings)

    // Check if CSV data collection failed
    if (!csvList || csvList.length === 0) {
      // Remove loading indicator
      if (loadingElement && document.body.contains(loadingElement)) {
        document.body.removeChild(loadingElement)
      }

      // Show error message using ElMessage (same as other error messages)
      ElMessage.error(
        'データの抽出に失敗しました。ネットワーク環境起因のため、再度お試しください'
      )

      // Cleanup CSV blocker and interceptor
      if (window.__csvDownloadBlocker) {
        window.__csvDownloadBlocker.deactivate()
        window.__csvDownloadBlocker = null
      }
      if (window.__csvInterceptor) {
        window.__csvInterceptor.deactivate()
        window.__csvInterceptor = null
      }

      return false
    }

    // Step 3: Enrich page text with additional analysis
    loadingElement.textContent = 'ページ情報を拡張中...'
    const pageText = enrichPageText(basePageText, csvList, mappings)

    // Step 4: Prepare metadata for text embedding (no attachments in Nint_Capture mode)
    loadingElement.textContent = 'メタデータを準備中...'
    const metadata = buildMetadata(pageText, mappings)

    // Step 5: Create screenshot from the display element (may include header)
    loadingElement.textContent = 'スクリーンショットを作成中...'
    const canvas = await createAdvancedScreenshot(
      element,
      (progressMessage) => {
        loadingElement.textContent = progressMessage
      }
    )

    // Step 5: Build PDF
    loadingElement.textContent = 'PDFを構築中...'
    // eslint-disable-next-line no-console
    console.log('📄 Building PDF with CSV list:', csvList.length, 'files')
    if (csvList.length > 0) {
      // eslint-disable-next-line no-console
      console.log(
        '  First CSV:',
        csvList[0].filename,
        csvList[0].bytes?.length || 0,
        'bytes'
      )
    }
    const pdfBytes = await buildAdvancedPDF(canvas, metadata, pageText, csvList)

    // Step 6: Download
    loadingElement.textContent = 'ダウンロード中...'
    const finalFilename = filename || generateFilename(pageText, csvList)
    const blob = new Blob([pdfBytes], { type: 'application/pdf' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = finalFilename
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)

    // Success callback
    if (onSuccess && typeof onSuccess === 'function') {
      onSuccess(finalFilename)
    }

    return true
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('高度PDFエクスポートに失敗しました:', error)
    // eslint-disable-next-line no-console
    console.error('Error details:', {
      message: error.message,
      stack: error.stack,
      name: error.name
    })

    alert(
      `高度PDFエクスポートに失敗しました。再試行してください。\nエラー: ${error.message}`
    )
    return false
  } finally {
    // Cleanup loading element - always execute this block
    try {
      // Remove by ID first
      const loadingById = document.getElementById('advanced-pdf-loading')
      if (loadingById && document.body.contains(loadingById)) {
        document.body.removeChild(loadingById)
      }

      // Fallback: remove by reference
      if (loadingElement && document.body.contains(loadingElement)) {
        document.body.removeChild(loadingElement)
      }

      // Extra cleanup: remove any orphaned loading elements
      const orphanedLoaders = document.querySelectorAll('#advanced-pdf-loading')
      orphanedLoaders.forEach((el) => {
        if (document.body.contains(el)) {
          document.body.removeChild(el)
        }
      })

      // Deactivate global CSV download blocker and interceptor
      if (window.__csvDownloadBlocker) {
        window.__csvDownloadBlocker.deactivate()
        window.__csvDownloadBlocker = null
      }
      if (window.__csvInterceptor) {
        window.__csvInterceptor.deactivate()
        window.__csvInterceptor = null
      }
    } catch (cleanupError) {
      // eslint-disable-next-line no-console
      console.warn('Failed to cleanup loading element:', cleanupError)
    }
  }
}
