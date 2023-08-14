import axios from 'axios'
// import router from 'src/router/index.js'
// import { ElMessage } from 'element-plus'
import { ElMessageBox } from 'element-plus'
import JSEncrypt from 'jsencrypt'
import { boot } from 'quasar/wrappers'

import { BASE_URL } from 'src/api/base.js'
import { DASHBOARDURL } from 'src/api/dashboard'
import { $t } from 'src/boot/i18n'
import { clearNintLocalStorage } from 'src/util/localstorage.js'

// 加密处理
const PUBLIC_KEY = `-----BEGIN PUBLIC KEY-----
MIGfMA0GCSqGSIb3DQEBAQUAA4GNADCBiQKBgQCmn/bVx5f5H+ZmdE3+XnMldlvV
3bMZtxeim7b8q1fRCI547geI4dWk/ulMfoDnN6jLAQQVJ3FyypcbUmIVDfKq99Yp
j3B3uqFamp9gHY/4cr3E92gAZeZf0WtsQSg7yDynkw382ds8wPoq4pXTBNKKZNUp
h/1nPiyUPYfUHx2z5QIDAQAB
-----END PUBLIC KEY-----
`

const PRIVATE_KEY = `
`

function strSplitByStep(str, step) {
  const arr = []
  let index = 0
  while (index < str.length) {
    arr.push(str.slice(index, (index += step)))
  }
  return arr
}

function superLongPrivateKeyDecrypt(content) {
  let result = ''
  if ([].includes(process.env.ENV)) {
    // 前端解密
    const encrypt = new JSEncrypt()
    encrypt.setPrivateKey(PRIVATE_KEY)
    const strArr = strSplitByStep(content, 172)
    strArr.forEach((value) => {
      result += encrypt.decrypt(value)
    })
    result = decodeURIComponent(result)
    result = JSON.parse(result)
  } else {
    result = content
  }
  return result
}

function superLongPublicKeyEncrypt(content) {
  let result = ''
  if (['pre', 'prod'].includes(process.env.ENV)) {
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
let authAlertCount = 0
let showBox = false
api.interceptors.response.use(
  (response) => {
    response.data.data = superLongPrivateKeyDecrypt(response.data.data)
    const excludeApi = [BASE_URL.GETALLAUTH]
    if (
      response.data.authVersion !== localStorage.getItem('-version') * 1 &&
      !authAlertCount &&
      !excludeApi.includes(response.config.url) &&
      !JSON.parse(response.config.data).data.dl_type
    ) {
      authAlertCount++

      clearNintLocalStorage()

      window.location.reload(true)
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

      const excludeApi = [BASE_URL.GETALLAUTH]
      if (
        err.response.data &&
        err.response.data.authVersion &&
        err.response.data.authVersion !==
          localStorage.getItem('-version') * 1 &&
        !authAlertCount &&
        !excludeApi.includes(err.response.config.url) &&
        !JSON.parse(err.response.config.data).data.dl_type
      ) {
        authAlertCount++

        clearNintLocalStorage()

        window.location.reload(true)
        return
      }
      const code = err.response.data.code
      if ((code + '').match(/^3[0-9]*/g)) {
        const url = encodeURIComponent(
          window.location.href.replace(process.env.BASEURL, '')
        )
        window.location.href = `${process.env.BASEURL}?redirect_url=${url}`
      } else if ((code + '').match(/^4[0-9]*/g)) {
        // ElMessage.error($t('$stat_params_error'))
        if (!showBox) {
          showBox = true
          ElMessageBox.confirm($t('$stat_params_error'), $t('$warning'), {
            confirmButtonText: $t('$confirm'),
            customClass: 'n-dialog-warning',
            showCancelButton: false,
            showClose: false,
            modal: false,
            center: true,
            dangerouslyUseHTMLString: true
          })
            .then(() => {
              showBox = false
            })
            .catch(() => {
              showBox = false
            })
        }
      } else if ((code + '').match(/^6[0-9]*/g)) {
        const excludeApi = [DASHBOARDURL.GETREPORTDATA]
        if (!excludeApi.includes(err.response.config.url)) {
          if (!showBox) {
            showBox = true
            ElMessageBox.confirm(err.response.data.message, $t('$warning'), {
              confirmButtonText: $t('$confirm'),
              customClass: 'n-dialog-warning',
              showCancelButton: false,
              showClose: false,
              modal: false,
              center: true,
              dangerouslyUseHTMLString: true
            })
              .then(() => {
                showBox = false
              })
              .catch(() => {
                showBox = false
              })
          }
        }
      } else if ((code + '').match(/^70003/g)) {
        if (!showBox) {
          showBox = true
          ElMessageBox.confirm('接続タイムアウト', $t('$warning'), {
            confirmButtonText: $t('$confirm'),
            customClass: 'n-dialog-warning',
            showCancelButton: false,
            showClose: false,
            modal: false,
            center: true,
            dangerouslyUseHTMLString: true
          })
            .then(() => {
              showBox = false
            })
            .catch(() => {
              showBox = false
            })
        }
      } else {
        if (!showBox) {
          showBox = true
          ElMessageBox.confirm($t('$stat_network_error'), $t('$warning'), {
            confirmButtonText: $t('$confirm'),
            customClass: 'n-dialog-warning',
            showCancelButton: false,
            showClose: false,
            modal: false,
            center: true,
            dangerouslyUseHTMLString: true
          })
            .then(() => {
              showBox = false
            })
            .catch(() => {
              showBox = false
            })
        }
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

export default boot(({ app }) => {
  // for use inside Vue files (Options API) through this.$axios and this.$api

  app.config.globalProperties.$axios = axios
  // ^ ^ ^ this will allow you to use this.$axios (for Vue Options API form)
  //       so you won't necessarily have to import axios in each vue file

  app.config.globalProperties.$api = api
  // ^ ^ ^ this will allow you to use this.$api (for Vue Options API form)
  //       so you can easily perform requests against your app's API
})

export { _post }
