import html2canvas from 'html2canvas'
import { jsPDF } from 'jspdf'



/**
 * CSVダウンロードAPI呼び出しをインターセプトして実際のデータを取得
 * @param {HTMLElement} element - 検索するDOM要素
 * @returns {Promise<Array>} CSVデータ配列
 */
async function getCSVData(element) {
  return new Promise((resolve) => {
    // CSVダウンロードボタンを検索
    const csvButtons = element.querySelectorAll('button, .btn')
    let csvButton = null
    
    for (const button of csvButtons) {
      const buttonText = button.textContent || ''
      if (buttonText.includes('CSV') && buttonText.includes('DL')) {
        csvButton = button
        break
      }
    }

    if (!csvButton) {
      console.warn('CSVダウンロードボタンが見つかりません')
      resolve(null)
      return
    }

    console.log('CSVダウンロードボタンが見つかりました。API呼び出しをインターセプトします')

    // XMLHttpRequestとfetchリクエストをインターセプト
    let requestIntercepted = false

    // XMLHttpRequestをインターセプト
    const originalXHROpen = XMLHttpRequest.prototype.open
    const originalXHRSend = XMLHttpRequest.prototype.send

    XMLHttpRequest.prototype.open = function (method, url, ...args) {
      this._url = url
      this._method = method
      return originalXHROpen.apply(this, [method, url, ...args])
    }

    XMLHttpRequest.prototype.send = function (data) {
      // レスポンスを監視
      this.addEventListener('load', function () {
        if (requestIntercepted) return
        
        try {
          // Content-Typeをチェック
          const contentType = this.getResponseHeader('Content-Type') || ''
          const isCSVResponse = contentType.includes('text/csv') || contentType.includes('application/csv')
          
          if (!isCSVResponse) {
            return // CSVでない場合は何もしない
          }
          
          requestIntercepted = true
          console.log('CSVレスポンスを検出しました:', this._url, 'Content-Type:', contentType)
          
          if (this.responseType === 'blob' || this.responseType === 'arraybuffer') {
            // blobまたはarraybufferレスポンスを処理
            let blob
            if (this.responseType === 'blob') {
              blob = this.response
            } else {
              // arraybufferをblobに変換
              blob = new Blob([this.response], { type: 'text/csv' })
            }
            
            if (blob && (blob.type.includes('text/csv') || blob.type.includes('application/octet-stream'))) {
              const reader = new FileReader()
              reader.onload = function (e) {
                const csvText = e.target.result
                const csvArray = parseCSVText(csvText)
                console.log('CSVデータの取得に成功しました:', csvArray.length, '行')
                resolve(csvArray)
              }
              reader.readAsText(blob)
            } else {
              console.warn('レスポンスがCSV形式ではありません:', blob.type)
              resolve(null)
            }
          } else if (this.responseType === '' || this.responseType === 'text') {
            // テキストレスポンスを処理
            const csvText = this.responseText
            const csvArray = parseCSVText(csvText)
            console.log('CSVデータの取得に成功しました:', csvArray.length, '行')
            resolve(csvArray)
          } else {
            console.warn('サポートされていないレスポンスタイプ:', this.responseType)
            resolve(null)
          }
        } catch (error) {
          console.error('CSVデータの解析に失敗しました:', error)
          resolve(null)
        }
      })
      
      return originalXHRSend.apply(this, [data])
    }

    // fetchリクエストをインターセプト
    const originalFetch = window.fetch
    window.fetch = function (url, options) {
      return originalFetch(url, options).then(response => {
        if (requestIntercepted) {
          return response
        }
        
        try {
          // Content-Typeをチェック
          const contentType = response.headers.get('Content-Type') || ''
          const isCSVResponse = contentType.includes('text/csv') || contentType.includes('application/csv')
          
          if (!isCSVResponse) {
            return response // CSVでない場合はそのまま返す
          }
          
          requestIntercepted = true
          console.log('CSVレスポンスを検出しました (fetch):', url, 'Content-Type:', contentType)
          
          if (response.ok) {
            return response.text().then(text => {
              const csvArray = parseCSVText(text)
              console.log('CSVデータの取得に成功しました:', csvArray.length, '行')
              resolve(csvArray)
              return response
            })
          } else {
            console.warn('CSVレスポンスがエラーです:', response.status)
            resolve(null)
            return response
          }
        } catch (error) {
          console.error('CSVデータの解析に失敗しました (fetch):', error)
          resolve(null)
          return response
        }
      })
    }

    // CSVボタンをクリック
    csvButton.click()

    // タイムアウト処理
    setTimeout(() => {
      if (!requestIntercepted) {
        console.warn('CSVレスポンスを検出できませんでした。')
        // 元のメソッドを復元
        XMLHttpRequest.prototype.open = originalXHROpen
        XMLHttpRequest.prototype.send = originalXHRSend
        window.fetch = originalFetch
        
        // エラーメッセージを表示
        alert('CSVデータの取得に失敗しました。CSVダウンロードボタンが正しく機能しているか確認してください。')
        resolve(null)
      }
    }, 10000)
  })
}

/**
 * CSVテキストを二次元配列に解析
 * @param {string} csvText - CSVテキスト
 * @returns {Array} CSVデータ配列
 */
function parseCSVText(csvText) {
  const lines = csvText.split('\n')
  const result = []
  
  for (const line of lines) {
    if (line.trim()) {
      // シンプルなCSV解析、カンマ区切りの値を処理
      const row = line.split(',').map(cell => cell.trim().replace(/^"|"$/g, ''))
      result.push(row)
    }
  }
  
  return result
}

/**
 * CSVデータを元のCSVテキスト形式に変換
 * @param {Array} csvData - CSVデータ配列
 * @returns {string} CSVテキストHTML文字列
 */
function csvToTableHTML(csvData) {
  if (!csvData || csvData.length === 0) {
    return ''
  }

  // データサイズをチェック
  const maxRows = 1000 // 最大1000行に制限
  const maxCellsPerRow = 50 // 最大50列に制限
  
  let processedData = csvData
  
  // 行数制限
  if (csvData.length > maxRows) {
    console.warn(`CSVデータが大きすぎます。${maxRows}行に制限します。元の行数: ${csvData.length}`)
    processedData = csvData.slice(0, maxRows)
    // 最後に制限メッセージを追加
    processedData.push([`... (${csvData.length - maxRows}行が省略されました)`])
  }
  
  // 列数制限
  processedData = processedData.map(row => {
    if (row.length > maxCellsPerRow) {
      const truncatedRow = row.slice(0, maxCellsPerRow)
      truncatedRow.push('...')
      return truncatedRow
    }
    return row
  })

  // 二次元配列をCSVテキスト形式に変換
  const csvText = processedData.map(row => 
    row.map(cell => {
      // セルにカンマ、引用符、または改行が含まれている場合は、引用符で囲む必要がある
      if (cell.includes(',') || cell.includes('"') || cell.includes('\n')) {
        return `"${cell.replace(/"/g, '""')}"`
      }
      return cell
    }).join(',')
  ).join('\n')

  let html = '<div style="page-break-before: always; margin-top: 20px; font-family: "Courier New", monospace;">'
  html += '<h3 style="color: #333; margin-bottom: 15px; font-size: 16px; border-bottom: 2px solid #007bff; padding-bottom: 5px;">#CSV</h3>'
  
  // データサイズ情報を表示
  if (csvData.length > maxRows) {
    html += `<p style="color: #666; font-size: 12px; margin-bottom: 10px;">データが大きいため、最初の${maxRows}行のみ表示されています。全データ: ${csvData.length}行</p>`
  }
  
  html += '<div style="background-color: #f8f9fa; border: 1px solid #dee2e6; border-radius: 4px; padding: 15px; margin-top: 10px;">'
  html += '<pre style="margin: 0; font-size: 11px; line-height: 1.4; color: #212529; white-space: pre-wrap; word-wrap: break-word; overflow-x: auto;">'
  html += csvText
  html += '</pre>'
  html += '</div>'
  return html
}

/**
 * ページ要素をPDFに変換してダウンロード
 * @param {HTMLElement} element - 変換するDOM要素
 * @param {string} filename - ファイル名（拡張子なし）
 * @param {Object} options - 設定オプション
 */
export async function exportToPDF(element, filename = 'export', options = {}) {
  try {
    // 要素のサイズをチェックして適切なスケールを決定
    const elementWidth = element.scrollWidth
    const elementHeight = element.scrollHeight
    const maxDimension = 4000 // 最大4000px
    const scale = Math.min(1.5, maxDimension / Math.max(elementWidth, elementHeight))
    

    // デフォルト設定
    const defaultOptions = {
      scale, // 動的に計算されたスケール
      useCORS: true, // CORSを有効にして外部画像を許可
      allowTaint: true, // 汚染されたcanvasを許可
      backgroundColor: '#ffffff',
      width: elementWidth,
      height: elementHeight,
      scrollX: 0,
      scrollY: 0,
      windowWidth: elementWidth,
      windowHeight: elementHeight,
      logging: false, // ログを無効化
      ignoreElements: (element) => {
        // 外部画像を無視
        if (element.tagName === 'IMG') {
          const src = element.src || ''
          return src.startsWith('http') && !src.includes(window.location.hostname)
        }
        return false
      },
      onclone: (clonedDoc) => {
        // クローンされたドキュメントで外部画像を置き換え
        const images = clonedDoc.querySelectorAll('img')
        images.forEach(img => {
          const src = img.src || ''
          if (src.startsWith('http') && !src.includes(window.location.hostname)) {
            // 外部画像をプレースホルダーに置き換え
            img.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHJlY3Qgd2lkdGg9IjYwIiBoZWlnaHQ9IjYwIiBmaWxsPSIjRjVGNUY1Ii8+CjxwYXRoIGQ9Ik0yMCAyMEg0MFY0MEgyMFYyMFoiIGZpbGw9IiNEOUQ5RDkiLz4KPHN2ZyB4PSIyNSIgeT0iMjUiIHdpZHRoPSIxMCIgaGVpZ2h0PSIxMCIgdmlld0JveD0iMCAwIDEwIDEwIiBmaWxsPSJub25lIj4KPHBhdGggZD0iTTUgM0w3IDVMMyA1TDUgM1oiIGZpbGw9IiM5OTk5OTkiLz4KPC9zdmc+Cjwvc3ZnPgo='
          }
        })
      },
      ...options
    }

    // ローディング状態を表示
    const loadingElement = document.createElement('div')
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
    loadingElement.textContent = 'PDFを生成中...'
    document.body.appendChild(loadingElement)

    // CSVデータの取得を試行
    let csvData = null
    if (options.includeCsv !== false) {
      try {
        loadingElement.textContent = 'CSVデータを取得中...'
        csvData = await getCSVData(element)
        if (!csvData) {
          console.warn('CSVデータが取得できませんでした')
        }
      } catch (error) {
        console.warn('CSVデータの取得に失敗しました:', error)
        csvData = null
      }
    }

    // CSVデータが取得できた場合、ページに追加
    let csvElement = null
    if (csvData) {
      loadingElement.textContent = 'CSVデータを処理中...'
      
      // CSVデータコンテナを作成
      csvElement = document.createElement('div')
      csvElement.innerHTML = csvToTableHTML(csvData)
      csvElement.style.cssText = `
        position: absolute;
        top: -9999px;
        left: -9999px;
        width: 800px;
        background: white;
        padding: 20px;
        font-family: Arial, sans-serif;
      `
      document.body.appendChild(csvElement)
    }

    loadingElement.textContent = 'PDFを生成中...'

    // html2canvasを使用して要素をcanvasに変換
    let canvas
    try {
      canvas = await html2canvas(element, defaultOptions)
      
      // canvasの有効性をチェック
      if (!canvas || canvas.width === 0 || canvas.height === 0) {
        throw new Error('Invalid canvas generated')
      }
      
      // canvasサイズ制限をチェック
      const maxCanvasPixels = 16777216 // 16MP (4096x4096)
      const canvasPixels = canvas.width * canvas.height
      if (canvasPixels > maxCanvasPixels) {
        console.warn(`Canvas too large: ${canvas.width}x${canvas.height} (${canvasPixels} pixels). Max allowed: ${maxCanvasPixels} pixels`)
        
        // より小さなスケールで再試行
        const newScale = Math.sqrt(maxCanvasPixels / canvasPixels) * scale
        const retryOptions = {
          ...defaultOptions,
          scale: newScale
        }
        
        canvas = await html2canvas(element, retryOptions)
        
        // 再チェック
        const retryPixels = canvas.width * canvas.height
        if (retryPixels > maxCanvasPixels) {
          throw new Error(`Canvas still too large after retry: ${canvas.width}x${canvas.height}. Please reduce content size.`)
        }
      }
    } catch (error) {
      console.error('Canvas生成に失敗しました (CORS enabled):', error)
      
      // Fallback: CORSを無効にして再試行
      try {
        const fallbackOptions = {
          ...defaultOptions,
          useCORS: false,
          allowTaint: false,
          logging: false
        }
        
        canvas = await html2canvas(element, fallbackOptions)
        
        // canvasの有効性をチェック
        if (!canvas || canvas.width === 0 || canvas.height === 0) {
          throw new Error('Invalid fallback canvas generated')
        }
      } catch (fallbackError) {
        console.error('Fallback canvas生成も失敗しました:', fallbackError)
        
        // ローディング状態を削除
        if (loadingElement && document.body.contains(loadingElement)) {
          document.body.removeChild(loadingElement)
        }
        
        // エラーメッセージを表示
        alert('PDF生成に失敗しました。ページのレンダリングに問題があります。')
        return false
      }
    }
    
    // CSVデータが存在する場合、それもcanvasに変換
    let csvCanvas = null
    if (csvElement) {
      try {
        // CSV要素のサイズをチェック
        const elementHeight = csvElement.scrollHeight
        const maxHeight = 5000 // 最大高さ制限（ピクセル）
        
        if (elementHeight > maxHeight) {
          console.warn(`CSV要素が大きすぎます。高さ: ${elementHeight}px, 最大: ${maxHeight}px`)
          // 要素の高さを制限
          csvElement.style.maxHeight = `${maxHeight}px`
          csvElement.style.overflow = 'auto'
        }
        
        csvCanvas = await html2canvas(csvElement, {
          scale: 1.0, // CSVの場合はスケールを下げる
          useCORS: false,
          allowTaint: false,
          backgroundColor: '#ffffff',
          width: csvElement.scrollWidth,
          height: Math.min(csvElement.scrollHeight, maxHeight),
          logging: false
        })
        
        // CSV canvasの有効性をチェック
        if (!csvCanvas || csvCanvas.width === 0 || csvCanvas.height === 0) {
          console.warn('CSV canvasが無効です')
          csvCanvas = null
        } else if (csvCanvas.width * csvCanvas.height > 10000000) { // 1000万ピクセル制限
          console.warn('CSV canvasが大きすぎます。スキップします。')
          csvCanvas = null
        }
      } catch (error) {
        console.warn('CSV canvasの生成に失敗しました:', error)
        csvCanvas = null
      }
      
      // CSV要素をクリーンアップ
      if (csvElement && document.body.contains(csvElement)) {
        document.body.removeChild(csvElement)
      }
    }
    
    // ローディング状態を削除
    if (loadingElement && document.body.contains(loadingElement)) {
      document.body.removeChild(loadingElement)
    }

    // PDFを作成
    let imgData
    try {
      imgData = canvas.toDataURL('image/png', 0.95) // 画像品質を少し圧縮
      
      if (!imgData || imgData === 'data:,' || !imgData.startsWith('data:image/')) {
        throw new Error('Invalid image data generated')
      }
    } catch (error) {
      console.error('画像データの生成に失敗しました:', error)
      
      // ローディング状態を削除
      if (loadingElement && document.body.contains(loadingElement)) {
        document.body.removeChild(loadingElement)
      }
      
      // エラーメッセージを表示
      alert('PDF生成に失敗しました。画像データの生成に問題があります。')
      return false
    }
    // eslint-disable-next-line new-cap
    const pdf = new jsPDF({
      orientation: canvas.width > canvas.height ? 'landscape' : 'portrait',
      unit: 'mm',
      format: 'a4'
    })

    // PDF内の画像サイズを計算
    const pdfWidth = pdf.internal.pageSize.getWidth()
    const pdfHeight = pdf.internal.pageSize.getHeight()
    const imgWidth = canvas.width
    const imgHeight = canvas.height
    const ratio = Math.min(pdfWidth / imgWidth, pdfHeight / imgHeight)
    const finalWidth = imgWidth * ratio
    const finalHeight = imgHeight * ratio

    // メインページコンテンツを追加
    if (finalHeight > pdfHeight) {
      const pageHeight = pdfHeight
      const totalPages = Math.ceil(finalHeight / pageHeight)
      
      for (let i = 0; i < totalPages; i++) {
        if (i > 0) {
          pdf.addPage()
        }
        
        const yOffset = -i * pageHeight
        pdf.addImage(imgData, 'PNG', 0, yOffset, finalWidth, finalHeight)
      }
    } else {
      // 単ページコンテンツ、中央揃えで表示
      const xOffset = (pdfWidth - finalWidth) / 2
      const yOffset = (pdfHeight - finalHeight) / 2
      pdf.addImage(imgData, 'PNG', xOffset, yOffset, finalWidth, finalHeight)
    }

    // CSVデータが存在する場合、新しいページを追加
    if (csvCanvas) {
      try {
        pdf.addPage()
        
        const csvImgData = csvCanvas.toDataURL('image/png', 0.95)
        
        // CSV画像データの有効性をチェック
        if (!csvImgData || csvImgData === 'data:,' || !csvImgData.startsWith('data:image/')) {
          console.warn('CSV画像データが無効です。CSVページをスキップします。')
        } else {
          const csvImgWidth = csvCanvas.width
          const csvImgHeight = csvCanvas.height
          const csvRatio = Math.min(pdfWidth / csvImgWidth, pdfHeight / csvImgHeight)
          const csvFinalWidth = csvImgWidth * csvRatio
          const csvFinalHeight = csvImgHeight * csvRatio

          if (csvFinalHeight > pdfHeight) {
            const pageHeight = pdfHeight
            const totalPages = Math.ceil(csvFinalHeight / pageHeight)
            
            for (let i = 0; i < totalPages; i++) {
              if (i > 0) {
                pdf.addPage()
              }
              
              const yOffset = -i * pageHeight
              pdf.addImage(csvImgData, 'PNG', 0, yOffset, csvFinalWidth, csvFinalHeight)
            }
          } else {
            // 単ページコンテンツ、中央揃えで表示
            const xOffset = (pdfWidth - csvFinalWidth) / 2
            const yOffset = (pdfHeight - csvFinalHeight) / 2
            pdf.addImage(csvImgData, 'PNG', xOffset, yOffset, csvFinalWidth, csvFinalHeight)
          }
        }
      } catch (error) {
        console.warn('CSVページの追加に失敗しました:', error)
      }
    }

    // PDFをダウンロード
    pdf.save(`${filename}.pdf`)
    
    return true
  } catch (error) {
    console.error('PDFエクスポートに失敗しました:', error)
    
    // ローディング状態を削除（まだ存在する場合）
    const loadingElements = document.querySelectorAll('div[style*="position: fixed"]')
    loadingElements.forEach(el => {
      if (document.body.contains(el)) {
        document.body.removeChild(el)
      }
    })
    
    // エラーメッセージを表示
    alert('PDFエクスポートに失敗しました。再試行してください')
    return false
  }
}

/**
 * ページ全体をPDFとしてエクスポート
 * @param {string} filename - ファイル名
 */
export async function exportPageToPDF(filename = 'page-export') {
  const element = document.body
  return await exportToPDF(element, filename)
}

/**
 * 指定された領域をPDFとしてエクスポート
 * @param {string} selector - CSSセレクター
 * @param {string} filename - ファイル名
 */
export async function exportElementToPDF(selector, filename = 'element-export') {
  const element = document.querySelector(selector)
  if (!element) {
    console.error(`セレクター "${selector}" の要素が見つかりません`)
    return false
  }
  return await exportToPDF(element, filename)
}
