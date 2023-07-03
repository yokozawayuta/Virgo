import { _post } from 'boot/axios'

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
      query += 'data[' + key + ']=' + params[key] + '&'
    })
    query += 'data[error_url]=' + `${process.env.BASEURL}/v/error`
    window.open(`${process.env.BASEURL}${url}?${query}`)
  } else {
    _post(url, params, {
      headers: { 'X-Requested-With': 'XMLHttpRequest' },
      responseType: 'arraybuffer',
      timeout: 180000
    })
      .then((resp) => {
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
          close()
        } catch {
          const arrayBufferView = new Uint8Array(resp.data)
          if (type === 'csv') {
            download(
              new Blob([resp.data], { type: 'text/csv;charset=utf-8' }),
              new Date().getTime() + '.csv'
            )
          } else if (type === 'xls') {
            const result = new Blob([arrayBufferView], {
              type: 'application/vnd.ms-excel;charset=utf-8'
            })
            download(result, new Date().getTime() + '.xlsx')
          } else if (type === 'xls_all') {
            const result = new Blob([arrayBufferView], {
              type: 'application/vnd.ms-excel;charset=utf-8'
            })
            download(result, new Date().getTime() + '.xlsx')
          }
          close()
        }
      })
      .finally(() => {
        close()
      })
  }
}
export { NDownLoad }
