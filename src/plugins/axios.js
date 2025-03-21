// src/plugins/axios.js
import axios from 'axios'
import { ElMessage } from 'element-plus'
import JSEncrypt from 'jsencrypt'

import { $t } from '@/boot/i18n'

import { BASE_URL } from '@/api/base.js'
import { DASHBOARDURL } from '@/api/dashboard'
import store from '@/store/index.js'
import { clearLocalStorageExceptReadItem } from '@/util/localstorage.js'

// elmessage 单例
let messageInstance = null
const singleMessage = (options) => {
  if (!messageInstance) {
    messageInstance = ElMessage(options)
    setTimeout(() => {
      messageInstance.close()
      messageInstance = false
    }, 3000)
  }
}
const array = ['error', 'success', 'info', 'warning']
array.forEach((type) => {
  singleMessage[type] = (options) => {
    if (typeof options === 'string') {
      options = { message: options }
    }
    options.type = type
    return singleMessage(options)
  }
})

const PUBLIC_KEY = `-----BEGIN PUBLIC KEY-----
MIGfMA0GCSqGSIb3DQEBAQUAA4GNADCBiQKBgQCmn/bVx5f5H+ZmdE3+XnMldlvV
3bMZtxeim7b8q1fRCI547geI4dWk/ulMfoDnN6jLAQQVJ3FyypcbUmIVDfKq99Yp
j3B3uqFamp9gHY/4cr3E92gAZeZf0WtsQSg7yDynkw382ds8wPoq4pXTBNKKZNUp
h/1nPiyUPYfUHx2z5QIDAQAB
-----END PUBLIC KEY-----`

function strSplitByStep(str, step) {
  const arr = []
  let index = 0
  while (index < str.length) {
    arr.push(str.slice(index, (index += step)))
  }
  return arr
}

function superLongPublicKeyEncrypt(content) {
  let result = ''
  if (['pre', 'local', 'prod'].includes(process.env.ENV)) {
    content = JSON.stringify(content)
    content = encodeURIComponent(content)
    const encrypt = new JSEncrypt()
    encrypt.setPublicKey(PUBLIC_KEY)
    const strArr = strSplitByStep(content, 100)
    strArr.forEach((value) => {
      result += encrypt.encrypt(value)
    })
  } else {
    result = content
  }
  return result
}

const api = axios.create({
  baseURL: '/api',
  timeout: 1000 * 60,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
    'Accept-Language': 'ja'
  }
})

const getQueryParams = () => {
  const params = {}
  const queryString = window.location.search.substring(1)
  const pairs = queryString.split('&')
  pairs.forEach((pair) => {
    const [key, value] = pair.split('=').map(decodeURIComponent)
    if (key && value !== undefined) {
      params[key] = value
    }
  })
  return params
}
const queryParams = getQueryParams()
const reloadWithoutLoop = () => {
  const loopCount = parseInt(queryParams.loopCount, 10) || 0
  if (loopCount >= 3) {
    console.error('最大ループ回数に達しました。APIレスポンスを確認して下さい')
    ElMessage.error('サービスに障害が発生しています。')
  } else {
    const currentUrl = new URL(window.location.href)
    currentUrl.searchParams.set('loopCount', loopCount + 1)
    window.location.href = currentUrl.toString()
  }
}
let authAlertCount = 0

api.interceptors.response.use(
  (response) => {
    const excludeApi = [BASE_URL.GETALLAUTH]
    if (
      response.data.authVersion !== localStorage.getItem('-version') * 1 &&
      !authAlertCount &&
      !excludeApi.includes(response.config.url) &&
      !response.config.dl_type
    ) {
      authAlertCount++
      clearLocalStorageExceptReadItem()
      reloadWithoutLoop()
      return
    }
    return Promise.resolve(response)
  },
  (err) => {
    if (err.response?.data) {
      if (err.response.config.responseType === 'arraybuffer') {
        const enc = new TextDecoder('utf-8')
        err.response.data = JSON.parse(enc.decode(new Uint8Array(err.response.data))) || {}
      }

      const excludeApi = [BASE_URL.GETALLAUTH]
      if (
        err.response.data.authVersion &&
        err.response.data.authVersion !== localStorage.getItem('-version') * 1 &&
        !authAlertCount &&
        !excludeApi.includes(err.response.config.url) &&
        !err.response.config.dl_type
      ) {
        authAlertCount++
        clearLocalStorageExceptReadItem()
        reloadWithoutLoop()
        return
      }

      const code = err.response.data.code
      if ((code + '').match(/^30004/g)) {
        store.commit('example/setErrorExpired')
      } else if ((code + '').match(/^30005/g)) {
        window.location.href = `${process.env.BASEURL}/site/rule`
      } else if ((code + '').match(/^3[0-9]*/g)) {
        const url = encodeURIComponent(window.location.href.replace(process.env.BASEURL, ''))
        window.location.href = `${process.env.BASEURL}?redirect_url=${url}`
      } else if ((code + '').match(/^4[0-9]*/g)) {
        singleMessage({
          showClose: true,
          message: $t('$stat_params_error'),
          dangerouslyUseHTMLString: true,
          type: 'error',
          duration: 0
        })
      } else if ((code + '').match(/^6[0-9]*/g)) {
        const excludeApi = [DASHBOARDURL.GETREPORTDATA]
        if (!excludeApi.includes(err.response.config.url)) {
          singleMessage({
            showClose: true,
            message: err.response.data.message,
            dangerouslyUseHTMLString: true,
            type: 'error',
            duration: 0
          })
        }
      } else if ((code + '').match(/^70003/g)) {
        singleMessage({
          showClose: true,
          message: '接続タイムアウト',
          type: 'error',
          duration: 0
        })
      } else {
        singleMessage({
          showClose: true,
          message: $t('$stat_network_error'),
          type: 'error',
          duration: 0
        })
      }
    }
    return Promise.reject(err)
  }
)

api.interceptors.request.use(
  (config) => {
    config.dl_type = config.data?.dl_type
    config.headers.Lang = store.state.lang.language || 'ja'

    const queryData = config.data
    if (queryData.market) {
      let market = queryData.market
      if (market === 'amazontree' && store.state.example.calculation.amazon) {
        market = 'amazon'
      }
      config.headers.Calculation = store.state.example.calculation[market] || ''
    }
    config.data = { data: superLongPublicKeyEncrypt(config.data) }
    return config
  },
  (error) => Promise.reject(error)
)

export async function _post(url, data = {}, config) {
  if (!url) return
  return config ? api.post(url, data, config) : api.post(url, data)
}

export default api
