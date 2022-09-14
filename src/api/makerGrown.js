import { _post } from 'boot/axios'

const LOGIN_URL = {
  LOGIN: '/site/login',
  CHECKLOGIN: '/site/check-login',
  GETVERCODE: '/site/get-captcha-code',
  LOGOUT: '/site/logout',
  VERIFYLOGIN: '/site/verify-login',
  CHANGEPASSWORD: '/user/change-password'
}

export function loginAPI(params) {
  return _post(LOGIN_URL.LOGIN, params)
}
export function getVerCodeAPI(params) {
  return _post(LOGIN_URL.GETVERCODE, params)
}
