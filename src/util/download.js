import { _post } from 'boot/axios'
import Papa from 'papaparse'
import * as XLSX from 'xlsx'
import XLSXS from 'xlsx-style'

import { CODE } from 'src/api/code.js'
import { $t } from 'src/boot/i18n'
import store from 'src/store/index.js'

import { open, close } from './loading'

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

function NDownLoad(params, url, type) {
  open()
  if (!isSupported('ArrayBuffer') || !isSupported('Blob')) {
    let query = ''
    Object.keys(params).forEach((key) => {
      query += 'data[' + key + ']=' + encodeURIComponent(params[key]) + '&'
    })
    // query += 'data[error_url]=' + `${process.env.BASEURL}/v/error`
    window.open(`${process.env.BASEURL}/api${url}?${query}`)
  } else {
    _post(url, params, {
      headers: { 'X-Requested-With': 'XMLHttpRequest' },
      responseType: 'arraybuffer',
      timeout: 180000
    })
      .then((resp) => {
        let fileName = ''
        const filenameMatchArr =
          // eslint-disable-next-line no-useless-escape
          resp.headers['content-disposition'].match(/filename=(.+)/g)
        if (filenameMatchArr.length > 0) {
          const tmp = filenameMatchArr[0].replace('filename=', '')
          fileName = decodeURIComponent(tmp)
        }
        try {
          let data = {}
          const res = resp.data
          const enc = new TextDecoder('utf-8')
          data = JSON.parse(enc.decode(new Uint8Array(res))) || {}
          if (data?.code) {
            if (
              data.code === CODE.DATE_NO_AUTH ||
              data.code === CODE.CID_NO_AUTH ||
              data.code === CODE.PARAMSERROR
            ) {
              store.commit('example/setError', $t('$paramsInValid'))
            } else if (data.code === CODE.DL_NO_AUTH) {
              store.commit('example/setError', data.message)
            }
            return
          }
        } catch {
          const arrayBufferView = new Uint8Array(resp.data)
          if (type === 'csv') {
            if (!fileName) {
              fileName = new Date().getTime() + '.csv'
            }
            download(
              new Blob([resp.data], { type: 'text/csv;charset=utf-8' }),
              fileName
            )
          } else if (type === 'xls') {
            if (!fileName) {
              fileName = new Date().getTime() + '.xlsx'
            }
            const result = new Blob([arrayBufferView], {
              type: 'application/vnd.ms-excel;charset=utf-8'
            })
            download(result, fileName)
          } else if (type === 'xls_all') {
            if (!fileName) {
              fileName = new Date().getTime() + '.xlsx'
            }
            const result = new Blob([arrayBufferView], {
              type: 'application/vnd.ms-excel;charset=utf-8'
            })
            download(result, fileName)
          }
        }
      })
      .finally(() => {
        close()
      })
  }
}

// oriData = [
//   [header1,header2,header3,header4],
//   [value1,value2,value3,value4],
//   [value1,value2,value3,value4],
//   [value1,value2,value3,value4],
// ]
function downloadExcel(oriData, fileName, sheetName = 'Sheet1') {
  if (!fileName) {
    const date = new Date().getTime()
    const dateFloor = Math.floor(date / 1000)
    fileName = `${dateFloor}.xlsx`
  } else {
    fileName = fileName + '.xlsx'
  } // 文件名称

  // 数据，一定注意需要时二维数组
  const wsName = sheetName // Excel第一个sheet的名称
  const wb = XLSX.utils.book_new()
  const ws = XLSX.utils.aoa_to_sheet(oriData)
  for (const item in ws) {
    if (ws[item].v) {
      ws[item].s = {
        font: { sz: 14, bold: true, color: { rgb: 'FFFFAA00' } },
        fill: { bgColor: { indexed: 64 }, fgColor: { rgb: 'FFFF00' } }
      }
      if (ws[item].t === 'n' && Number.isInteger(ws[item].v)) {
        ws[item].z = '#,##0'
      }
    } else {
      if (ws[item].v === 0) {
        ws[item].z = '#-'
      }
    }
    wb.Sheets.Sheet1['!cols'].push({
      wpx: 140
    })
  }
  XLSX.utils.book_append_sheet(wb, ws, wsName)
  XLSX.utils.sheet_to_csv() // 将数据添加到工作薄
  XLSX.writeFile(wb, fileName) // 导出Excel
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

function downloadExcel1(oriData, fileName, sheetName = 'Sheet1') {
  const wb = XLSX.utils.book_new()
  const ws = XLSX.utils.aoa_to_sheet([
    ['hellow', 'world'],
    [1, 2]
  ])
  const cellStyle = {
    font: {
      bold: true,
      color: '#FF0000'
    },
    fill: {
      fgColor: {
        rgb: 'FFFF0000'
      }
    }
  }
  XLSXS.utils.sheet_setCellStyle(ws, 'A1', cellStyle)
  XLSX.utils.book_append_sheet(wb, ws, 'Sheet1')
  XLSX.writeFile(wb, 'example.xlsx')
}

export { downloadExcel, downloadCsv, downloadExcel1 }

export { NDownLoad }
