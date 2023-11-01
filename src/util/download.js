import { _post } from 'boot/axios'
import Papa from 'papaparse'
import * as XLSX from 'xlsx'
import XLSXS from 'xlsx-js-style'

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

function downloadExcel(oriData, fileName, sheetName = 'Sheet1') {
  if (!fileName) {
    const date = new Date().getTime()
    const dateFloor = Math.floor(date / 1000)
    fileName = `${dateFloor}.xlsx`
  } else {
    fileName = fileName + '.xlsx'
  } //
  // const body = oriData.slice(1)
  // const header = []
  // oriData[0].forEach((element) => {
  //   header.push({
  //     v: element,
  //     t: 's',
  //     s: {
  //       // font 字体属性
  //       font: {
  //         bold: true,
  //         sz: 12,
  //         name: '宋体'
  //       },
  //       // alignment 对齐方式
  //       alignment: {
  //         vertical: 'center', // 垂直居中
  //         horizontal: 'center' // 水平居中
  //       },
  //       // fill 颜色填充属性
  //       fill: {
  //         fgColor: { rgb: '03A3E3' }
  //       }
  //     }
  //   })
  // })
  // body.unshift(header) // 将定义好的表头添加到 body 中

  const worksheet = XLSX.utils.aoa_to_sheet(oriData) // aoa_to_sheet 将二维数组转成 sheet
  for (const key in worksheet) {
    if (worksheet[key].v) {
      if (/^[A-Z]1$/.test(key)) {
        worksheet[key] = {
          ...worksheet[key],
          s: {
            // font 字体属性
            font: {
              bold: true,
              sz: 10,
              name: 'Arial'
            },
            // alignment 对齐方式
            alignment: {
              vertical: 'center', // 垂直居中
              horizontal: 'center' // 水平居中
            },
            // fill 颜色填充属性
            fill: {
              fgColor: { rgb: '03A3E3' }
            }
          }
        }
      } else {
        worksheet[key] = {
          ...worksheet[key],
          s: {
            // 设置样式属性
            font: {
              bold: false,
              sz: 10,
              name: 'Arial'
            },
            alignment: {
              vertical: 'center',
              horizontal: 'left'
            }
          }
        }
      }
    }
  }

  const workbook = XLSXS.utils.book_new() // 创建虚拟的 workbook
  XLSXS.utils.book_append_sheet(workbook, worksheet, sheetName) // 向 workbook 中添加 sheet
  XLSXS.writeFile(workbook, fileName) // 导出 workbook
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
