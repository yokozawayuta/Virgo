import html2canvas from 'html2canvas'
import { jsPDF } from 'jspdf'
import { PDFDocument } from 'pdf-lib'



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
 * CSVデータをPDF添付ファイル形式に変換
 * @param {Array} csvData - CSVデータ配列
 * @param {string} filename - CSVファイル名（拡張子なし）
 * @returns {Object} CSV添付情報を含むオブジェクト
 */
function processCSVForAttachment(csvData, filename = 'data') {
  if (!csvData || csvData.length === 0) {
    return null
  }

  // 二次元配列をCSVテキスト形式に変換
  const csvText = csvData.map(row => 
    row.map(cell => {
      // セルの値を文字列に変換
      const cellStr = String(cell || '').trim()
      
      // セルにカンマ、引用符、または改行が含まれている場合は、引用符で囲む
      if (cellStr.includes(',') || cellStr.includes('"') || cellStr.includes('\n') || cellStr.includes('\r')) {
        return `"${cellStr.replace(/"/g, '""')}"`
      }
      return cellStr
    }).join(',')
  ).join('\n')

  // UTF-8 BOMを追加してエンコーディング問題を防ぐ
  const csvWithBOM = '\uFEFF' + csvText
  
  // Base64エンコード
  const base64Data = btoa(unescape(encodeURIComponent(csvWithBOM)))

  return {
    filename: `${filename}.csv`,
    data: base64Data,
    mimeType: 'text/csv',
    originalRowCount: csvData.length,
    size: csvWithBOM.length
  }
}

/**
 * pdf-libを使用してPDFにCSVファイルを真の添付ファイルとして追加
 * @param {Uint8Array} pdfBytes - jsPDFで生成されたPDFのバイト配列
 * @param {Object} csvAttachment - processCSVForAttachment()の戻り値
 * @returns {Promise<Uint8Array>} 添付ファイル付きPDFのバイト配列
 */
async function addCSVAttachmentToPDF(pdfBytes, csvAttachment) {
  if (!csvAttachment || !csvAttachment.data) {
    return pdfBytes
  }

  try {
    // 既存のPDFを読み込み
    const pdfDoc = await PDFDocument.load(pdfBytes)
    
    // Base64データをUint8Arrayに変換
    const csvData = Uint8Array.from(atob(csvAttachment.data), c => c.charCodeAt(0))
    
    // CSVファイルを添付
    await pdfDoc.attach(csvData, csvAttachment.filename, {
      mimeType: csvAttachment.mimeType,
      description: `CSV data file containing ${csvAttachment.originalRowCount} rows`,
      creationDate: new Date(),
      modificationDate: new Date()
    })
    
    console.log(`CSV file attached using pdf-lib: ${csvAttachment.filename} (${csvAttachment.size} bytes, ${csvAttachment.originalRowCount} rows)`)
    
    // 修正されたPDFを返す
    return await pdfDoc.save()
  } catch (error) {
    console.warn('pdf-libでの添付に失敗しました:', error)
    // フォールバック: 元のPDFを返す
    return pdfBytes
  }
}



/**
 * ページ要素をPDFに変換してダウンロード
 * @param {HTMLElement} element - 変換するDOM要素
 * @param {string} filename - ファイル名（拡張子なし）
 * @param {Object} options - 設定オプション
 * @param {Function} onSuccess - ダウンロード成功時のコールバック関数
 */
export async function exportToPDF(element, filename = 'export', options = {}, onSuccess = null) {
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
    let csvAttachment = null
    if (options.includeCsv !== false) {
      try {
        loadingElement.textContent = 'CSVデータを取得中...'
        const csvData = await getCSVData(element)
        if (csvData) {
          loadingElement.textContent = 'CSVデータを処理中...'
          // CSV添付ファイルとして処理
          csvAttachment = processCSVForAttachment(csvData, filename)
        } else {
          console.warn('CSVデータが取得できませんでした')
        }
      } catch (error) {
        console.warn('CSVデータの取得に失敗しました:', error)
        csvAttachment = null
      }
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
    
    // CSVデータの処理は不要（添付ファイルとして処理するため）
    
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

    // CSV情報ページは追加しない（ユーザー要求により）

    // PDFを生成してCSV添付ファイルを追加
    try {
      // jsPDFからPDFバイト配列を取得
      const pdfBytes = pdf.output('arraybuffer')
      const pdfUint8Array = new Uint8Array(pdfBytes)
      
      // pdf-libを使用してCSVファイルを添付
      let finalPdfBytes = pdfUint8Array
      if (csvAttachment) {
        finalPdfBytes = await addCSVAttachmentToPDF(pdfUint8Array, csvAttachment)
      }
      
      // 最終PDFをダウンロード
      const blob = new Blob([finalPdfBytes], { type: 'application/pdf' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `${filename}.pdf`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
      
      // ダウンロード成功時のコールバックを呼び出し
      console.log('PDFダウンロード完了、コールバック呼び出し:', filename, 'onSuccess存在:', !!onSuccess)
      if (onSuccess && typeof onSuccess === 'function') {
        console.log('コールバック関数を実行中...')
        onSuccess(filename)
        console.log('コールバック関数実行完了')
      } else {
        console.log('コールバック関数が存在しないか、関数ではありません')
      }
      
    } catch (error) {
      console.warn('PDF生成またはCSV添付に失敗しました、通常のダウンロードにフォールバック:', error)
      // フォールバック: 通常のjsPDFダウンロード
      pdf.save(`${filename}.pdf`)
      
      // フォールバックでもダウンロード成功時のコールバックを呼び出し
      console.log('フォールバックPDFダウンロード完了、コールバック呼び出し:', filename, 'onSuccess存在:', !!onSuccess)
      if (onSuccess && typeof onSuccess === 'function') {
        console.log('フォールバックコールバック関数を実行中...')
        onSuccess(filename)
        console.log('フォールバックコールバック関数実行完了')
      } else {
        console.log('フォールバックコールバック関数が存在しないか、関数ではありません')
      }
    }
    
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
