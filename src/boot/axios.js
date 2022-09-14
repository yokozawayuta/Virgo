import { boot } from 'quasar/wrappers'
import axios from 'axios'
import qs from 'qs'
import router from 'src/router/index.js'
import { CODE } from 'src/api/code.js'
import JSEncrypt from 'jsencrypt'
// import { isNewVersion } from 'src/util/checkVersion'

// 加密处理
const PUBLIC_KEY = `-----BEGIN PUBLIC KEY-----
MIGfMA0GCSqGSIb3DQEBAQUAA4GNADCBiQKBgQCmn/bVx5f5H+ZmdE3+XnMldlvV
3bMZtxeim7b8q1fRCI547geI4dWk/ulMfoDnN6jLAQQVJ3FyypcbUmIVDfKq99Yp
j3B3uqFamp9gHY/4cr3E92gAZeZf0WtsQSg7yDynkw382ds8wPoq4pXTBNKKZNUp
h/1nPiyUPYfUHx2z5QIDAQAB
-----END PUBLIC KEY-----
`

const PRIVATE_KEY = `-----BEGIN RSA PRIVATE KEY-----
MIICXQIBAAKBgQCmn/bVx5f5H+ZmdE3+XnMldlvV3bMZtxeim7b8q1fRCI547geI
4dWk/ulMfoDnN6jLAQQVJ3FyypcbUmIVDfKq99Ypj3B3uqFamp9gHY/4cr3E92gA
ZeZf0WtsQSg7yDynkw382ds8wPoq4pXTBNKKZNUph/1nPiyUPYfUHx2z5QIDAQAB
AoGBAIhF5Zs7rOgbldSPJEZ4OpYV8c+8jMDoRFVCIusMuzqDU/pFOjZR9OgHbwiX
oZb4p3y3rP4cDyXB2MmInBz6Fk84Y+D7kQ2Qz1K7RyOCGwjCP9UeJz9FzAaWfDiL
m+vxVJj5/Yw0T1LUQOH8E0BQ3LlTySNgqG5QWxy80aNzXQ1hAkEA4RjqJowNSeng
uzQhIQFeEkQQ0U4BKvLo0aXlXomnA+TeA20ksZWOkuC0hsRNHWilnvMDcdqDs+Gr
oaWEDfrpOQJBAL2ABkPaQsxlhL2SEDUK7HHxptLCfqxzkNEdHOR1+dcCsp48eK58
ZCVmCcRZc7wWpfCEtMzxGg1V3WPS6bjqvA0CQQDgroXKRDFffducAMSwtTS49sfy
o/H2dNB/sx/n5W6YLHKO6PqfZ7EQWsrXWkm++R2YMulVU8/yVWeDyjqt2a3BAkBR
JxyHvlbQ9cDM9lpefNkZSuWoaIabD7q68v7GkAd4nr0jqr3762Vv5qzUG4LGz+Qs
hohvI+mGQHlZIJ/bAxuZAkAC0fscBrdNbiJNk3TLeiCjXqfvAVYyWZP23s8eW+mn
1/x9w060XoouxFer+8M10QWgY+J8Si35WD0Dva8E86Xw
-----END RSA PRIVATE KEY-----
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
    content = qs.stringify(content)
    if (content === '') {
      return undefined
    } else {
      content = qs.parse(content)
    }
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

function getQuery(url) {
  const obj = {}
  const arrNew = url.split('?')?.[1]?.split('&') || []
  arrNew.forEach((item) => {
    const keyValue = item.split('=')
    if (keyValue.length === 2) {
      obj[keyValue[0]] = keyValue[1]
    }
  })
  return obj
}

// Be careful when using SSR for cross-request state pollution
// due to creating a Singleton instance here;
// If any client changes this (global) instance, it might be a
// good idea to move this instance creation inside of the
// "export default () => {}" function below (which runs individually
// for each client)
const api = axios.create({
  baseURL: '/api',
  // baseURL: '/mock',
  timeout: 1000 * 5,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/x-www-form-urlencoded'
  }
})
api.interceptors.response.use(
  (response) => {
    if (
      response.data.code === CODE.NO_TOKEN ||
      response.data.code === CODE.UNKNOWN_TOKEN
    ) {
      router.push({ name: 'Login', query: getQuery(window.location.href) })
      return Promise.resolve(response)
    }
    response.data.data = superLongPrivateKeyDecrypt(response.data.data)
    return Promise.resolve(response)
  },
  (err) => {
    if (err.response.status === 504 || err.response.status === 404) {
      console.error({ message: '服务器被吃了⊙﹏⊙∥' })
    } else if (err.response.status === 403) {
      console.error({ message: '权限不足,请联系管理员!' })
    } else {
      console.error({ message: '未知错误!' })
    }
    // 转跳到错误页面
    return Promise.reject(err)
  }
)

// 添加请求拦截器
api.interceptors.request.use(
  function (config) {
    config.data = { data: superLongPublicKeyEncrypt(config.data) }
    config.data = qs.stringify(config.data)
    // 在发送请求之前做些什么
    return config
  },
  function (error) {
    // 对请求错误做些什么
    return Promise.reject(error)
  }
)

async function _post(url, data = {}, config) {
  // const isUpdate = await isNewVersion()
  // if (isUpdate) {
  //   return false
  // }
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
