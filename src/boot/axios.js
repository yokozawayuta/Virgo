import axios from 'axios'
import { ElMessage } from 'element-plus'
import JSEncrypt from 'jsencrypt'
import { boot } from 'quasar/wrappers'

import { BASE_URL } from '@/api/base.js'
import { DASHBOARDURL } from '@/api/dashboard'
import { $t } from '@/boot/i18n'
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
      options = {
        message: options
      }
    }
    options.type = type
    return singleMessage(options)
  }
})

// 加密处理
const PUBLIC_KEY = `-----BEGIN PUBLIC KEY-----
MIGfMA0GCSqGSIb3DQEBAQUAA4GNADCBiQKBgQCmn/bVx5f5H+ZmdE3+XnMldlvV
3bMZtxeim7b8q1fRCI547geI4dWk/ulMfoDnN6jLAQQVJ3FyypcbUmIVDfKq99Yp
j3B3uqFamp9gHY/4cr3E92gAZeZf0WtsQSg7yDynkw382ds8wPoq4pXTBNKKZNUp
h/1nPiyUPYfUHx2z5QIDAQAB
-----END PUBLIC KEY-----
`

// const PRIVATE_KEY = `
// `

function strSplitByStep(str, step) {
  const arr = []
  let index = 0
  while (index < str.length) {
    arr.push(str.slice(index, (index += step)))
  }
  return arr
}

// function superLongPrivateKeyDecrypt(content) {
//   let result = ''
//   if ([].includes(process.env.ENV)) {
//     // 前端解密
//     const encrypt = new JSEncrypt()
//     encrypt.setPrivateKey(PRIVATE_KEY)
//     const strArr = strSplitByStep(content, 172)
//     strArr.forEach((value) => {
//       result += encrypt.decrypt(value)
//     })
//     result = decodeURIComponent(result)
//     result = JSON.parse(result)
//   } else {
//     result = content
//   }
//   return result
// }

function superLongPublicKeyEncrypt(content) {
  let result = ''
  if (['pre', 'local', 'prod'].includes(process.env.ENV)) {
    // 前端加密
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

// function getQuery(url) {
//   const obj = {}
//   const arrNew = url.split('?')?.[1]?.split('&') || []
//   arrNew.forEach((item) => {
//     const keyValue = item.split('=')
//     if (keyValue.length === 2) {
//       obj[keyValue[0]] = keyValue[1]
//     }
//   })
//   return obj
// }

// Be careful when using SSR for cross-request state pollution
// due to creating a Singleton instance here;
// If any client changes this (global) instance, it might be a
// good idea to move this instance creation inside of the
// "export default () => {}" function below (which runs individually
// for each client)
const api = axios.create({
  baseURL: '/api',
  // baseURL: '/mock',
  timeout: 1000 * 60,
  withCredentials: true,

  headers: {
    'Content-Type': 'application/json',
    'Accept-Language': 'ja'

    // Authorization: 'Basic bmludF93ZWI6TG9uZ0xpdmVOaW50MjAxOQ=='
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
    const excludeApi = [BASE_URL.GETALLAUTH, BASE_URL.GET_ACTIVE_BANNER]
    if (
      response.data.authVersion !== localStorage.getItem('-version') * 1 &&
      !authAlertCount &&
      !excludeApi.includes(response.config.url) &&
      !response.config.dl_type &&
      !response.config.isStreaming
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
        err.response.data =
          JSON.parse(enc.decode(new Uint8Array(err.response.data))) || {}
      }

      const excludeApi = [BASE_URL.GETALLAUTH, BASE_URL.GET_ACTIVE_BANNER]
      if (
        err.response.data &&
        err.response.data.authVersion &&
        err.response.data.authVersion !==
          localStorage.getItem('-version') * 1 &&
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
        const url = encodeURIComponent(
          window.location.href.replace(process.env.BASEURL, '')
        )
        window.location.href = `${process.env.BASEURL}?redirect_url=${url}`
      } else if ((code + '').match(/^4[0-9]*/g)) {
        // ElMessage.error($t('$stat_params_error'))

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

    // if (err.response.status === 504 || err.response.status === 404) {
    //   console.error({ message: '服务器被吃了⊙﹏⊙∥' })
    // } else if (err.response.status === 403) {
    //   console.error({ message: '权限不足,请联系管理员!' })
    // } else {
    //   console.error({ message: '未知错误!' })
    // }
    return Promise.reject(err)
  }
)

// 添加请求拦截器
api.interceptors.request.use(
  function (config) {
    const method = String(config.method || 'get').toLowerCase()
    config.dl_type = config.data?.dl_type

    // add lang
    config.headers.Lang = store.state.lang.language || 'ja'

    if (method === 'get') {
      return config
    }

    // add calculation header
    const queryData = config.data
    if (queryData.market) {
      let market = queryData.market
      if (
        market === 'amazontree' &&
        !store.state.example.calculation.amazontree &&
        store.state.example.calculation.amazon
      ) {
        market = 'amazon'
      }
      config.headers.Calculation = store.state.example.calculation[market] || ''
    } else {
      // 如果没有 market 字段，尝试从 URL 或 store 中获取当前 market
      const urlParams = new URLSearchParams(window.location.search)
      const currentMarket =
        urlParams.get('Cpage') || store.state.example.currentMarket || 'rakuten'
      config.headers.Calculation =
        store.state.example.calculation[currentMarket] || ''
    }

    config.data = { data: superLongPublicKeyEncrypt(config.data) }
    // 在发送请求之前做些什么
    return config
  },
  function (error) {
    // 对请求错误做些什么
    return Promise.reject(error)
  }
)

async function _post(url, data = {}, config) {
  if (!url) {
    return
  }
  if (config) {
    return api.post(url, data, config)
  } else {
    return api.post(url, data)
  }
}

async function _get(url, params = {}, config = {}) {
  if (!url) {
    return
  }

  return api.get(url, {
    ...config,
    params: {
      ...(config.params || {}),
      ...params
    }
  })
}

export default boot(({ app }) => {
  // for use inside Vue files (Options API) through this.$axios and this.$api

  app.config.globalProperties.$axios = axios
  // ^ ^ ^ this will allow you to use this.$axios (for Vue Options API form)
  //       so you won't necessarily have to import axios in each vue file

  app.config.globalProperties.$api = api
  // ^ ^ ^ this will allow you to use this.$api (for Vue Options API form)
  //       so you can easily perform requests against your app's API
})

export { _get, _post }
