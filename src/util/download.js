import dayjs from 'dayjs'
import isoWeek from 'dayjs/plugin/isoWeek'
import Papa from 'papaparse'
import * as XLSX from 'xlsx'
import XLSXS from 'xlsx-js-style'

import { open, close } from './loading'

import { CODE } from '@/api/code.js'
import { _post } from '@/boot/axios'
import { $t } from '@/boot/i18n'
import store from '@/store/index.js'

dayjs.extend(isoWeek)

const download = require('downloadjs')
export function isSupported(responseType) {
  if (typeof XMLHttpRequest === 'undefined') {
    return false
  }
  const xhr = new XMLHttpRequest()
  xhr.open('GET', '/')
  try {
    xhr.responseType = responseType.toLowerCase()
  } catch (e) {
    return false
  }
  const x = xhr.responseType === responseType.toLowerCase()
  // response type support detected, move on..
  if (x) {
    if (window[responseType]) {
      return x
    } else {
      return false
    }
  } else {
    return x
  }
}

function NDownLoad(requestParams, apiUrl, downloadType) {
  open()
  if (!isSupported('ArrayBuffer') || !isSupported('Blob')) {
    let pathToApi = '/api'
    if (process.env.BASEURL === 'http://localhost:8080') {
      pathToApi = ''
    }
    let queryString = ''
    Object.keys(requestParams).forEach((key) => {
      queryString += `data[${key}]=${encodeURIComponent(requestParams[key])}&`
    })
    window.open(`${process.env.BASEURL}${pathToApi}${apiUrl}?${queryString}`)
    close()
    return
  }

  return _post(apiUrl, requestParams, {
    headers: { 'X-Requested-With': 'XMLHttpRequest' },
    responseType: 'arraybuffer',
    timeout: 180000
  })
    .then((response) => {
      let fileName = ''
      const contentDisposition = response.headers['content-disposition'] || ''
      const filenameMatches = contentDisposition.match(/filename=(.+)/g)
      if (filenameMatches?.length) {
        fileName = decodeURIComponent(
          filenameMatches[0].replace('filename=', '')
        )
      }

      try {
        const textDecoder = new TextDecoder('utf-8')
        const jsonText = textDecoder.decode(new Uint8Array(response.data))
        const errorData = JSON.parse(jsonText)
        if (errorData.code) {
          handleErrorCode(errorData)
          return errorData.code
        }
      } catch {
        const arrayBufferData = response.data

        if (downloadType === 'csv') {
          const csvText = new TextDecoder('utf-8').decode(
            new Uint8Array(arrayBufferData)
          )
          const parsedCsv = Papa.parse(csvText, { skipEmptyLines: true }).data

          const newCsv = Papa.unparse(parsedCsv)
          const bom = new Uint8Array([0xef, 0xbb, 0xbf])
          download(
            new Blob([bom, new TextEncoder().encode(newCsv)], {
              type: 'text/csv;charset=utf-8'
            }),
            fileName || `${Date.now()}.csv`
          )
        } else if (downloadType === 'xls' || downloadType === 'xls_all') {
          const workbook = XLSX.read(arrayBufferData, { type: 'array' })
          const firstSheetName = workbook.SheetNames[0]
          const worksheet = workbook.Sheets[firstSheetName]

          if (requestParams.date_type === 'week') {
            worksheet['!cols'] = worksheet['!cols'] || []
            worksheet['!cols'][0] = { wpx: 150 }
            worksheet['!cols'][1] = { wpx: 150 }
          }

          XLSXS.writeFile(workbook, fileName || `${Date.now()}.xlsx`)
        }
      }
    })
    .finally(() => {
      close()
    })
}

function handleErrorCode(errorData) {
  if (errorData.code === 20001) return
  if (
    [CODE.DATE_NO_AUTH, CODE.CID_NO_AUTH, CODE.PARAMSERROR].includes(
      errorData.code
    )
  ) {
    store.commit('example/setError', $t('$paramsInValid'))
  } else if (errorData.code === CODE.DL_NO_AUTH) {
    store.commit('example/setError', errorData.message)
  }
}

function downloadExcel(oriData, fileName, sheetName = 'Sheet1') {
  if (!fileName) {
    const date = new Date().getTime()
    const dateFloor = Math.floor(date / 1000)
    fileName = `${dateFloor}.xlsx`
  } else {
    fileName = fileName + '.xlsx'
  }

  const worksheet = XLSX.utils.aoa_to_sheet(oriData)

  const headerRowIndex = 0 // 表头行的索引（从0开始）
  const lastColumn = XLSX.utils.decode_range(worksheet['!ref']).e.c // 最后一列的索引

  for (let col = 0; col <= lastColumn; col++) {
    const cellAddress = XLSX.utils.encode_cell({ r: headerRowIndex, c: col })
    const cell = worksheet[cellAddress]

    cell.s = {
      font: { bold: true, sz: 10, name: 'Arial' },
      alignment: { vertical: 'center', horizontal: 'center' },
      fill: { fgColor: { rgb: '03A3E3' } }
    }
  }

  const workbook = XLSXS.utils.book_new()
  XLSXS.utils.book_append_sheet(workbook, worksheet, sheetName)
  XLSXS.writeFile(workbook, fileName)
}

function downloadCsv(oriData, fileName) {
  const csv = Papa.unparse(oriData)
  const bom = new Uint8Array([0xef, 0xbb, 0xbf])
  // 定义文件内容，类型必须为Blob 否则createObjectURL会报错
  const content = new Blob([bom, csv])
  // 生成url对象
  const urlObject = window.URL || window.webkitURL || window
  const url = urlObject.createObjectURL(content)
  // 生成<a></a>DOM元素
  const el = document.createElement('a')
  // 链接赋值
  el.href = url
  if (!fileName) {
    fileName = new Date().getTime()
  }
  el.download = `${fileName}.csv`
  // 必须点击否则不会下载
  el.click()
  // 移除链接释放资源
  urlObject.revokeObjectURL(url)
}
export { downloadExcel, downloadCsv }

export { NDownLoad }
