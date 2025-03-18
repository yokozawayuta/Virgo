import Papa from 'papaparse'
import * as XLSX from 'xlsx'
import XLSXS from 'xlsx-js-style'

import { open, close } from './loading'

import { CODE } from "@/api/code.js"
import { _post } from '@/boot/axios'
import { $t } from '@/boot/i18n'
import store from '@/store/index.js'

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

function NDownLoad(params, url, type, customFileName = '') {
  open()
  if (!isSupported('ArrayBuffer') || !isSupported('Blob')) {
    let query = ''
    Object.keys(params).forEach((key) => {
      query += 'data[' + key + ']=' + encodeURIComponent(params[key]) + '&'
    })
    // query += 'data[error_url]=' + `${process.env.BASEURL}/v/error`
    window.open(`${process.env.BASEURL}/api${url}?${query}`)
  } else {
    return _post(url, params, {
      headers: { 'X-Requested-With': 'XMLHttpRequest' },
      responseType: 'arraybuffer',
      timeout: 180000
    })
      .then((resp) => {
        let fileName = customFileName
        const filenameMatchArr = (resp.headers['content-disposition'] || '')?.match(/filename=(.+)/g)
        if (!fileName && filenameMatchArr?.length > 0) {
          const tmp = filenameMatchArr[0].replace('filename=', '')
          fileName = decodeURIComponent(tmp)
        }
        if (!fileName) {
          fileName = new Date().getTime() + (type === 'csv' ? '.csv' : '.xlsx')
        }
        try {
          const enc = new TextDecoder('utf-8')
          const data = JSON.parse(enc.decode(new Uint8Array(resp.data))) || {}
          if (data?.code) {
            if (data.code === 20001) { return 20001 }
            if ([CODE.DATE_NO_AUTH, CODE.CID_NO_AUTH, CODE.PARAMSERROR].includes(data.code)) {
              store.commit('example/setError', $t('$paramsInValid'))
            } else if (data.code === CODE.DL_NO_AUTH) {
              store.commit('example/setError', data.message)
            }
            return
          }
        } catch {
          const arrayBufferView = new Uint8Array(resp.data)
          const mimeType = type === 'csv' ? 'text/csv;charset=utf-8' : 'application/vnd.ms-excel;charset=utf-8'
          download(new Blob([arrayBufferView], { type: mimeType }), fileName)
        }
      })
      .finally(() => {
        close()
      })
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

function validateFileName(string) {
  // Windows, macOS, Linux でファイル名に使えない文字をアンダースコアに置換
  return string.replace(/[\\/:*?"<>|]/g, '_')
}

export { downloadExcel, downloadCsv }

export { NDownLoad , validateFileName}
