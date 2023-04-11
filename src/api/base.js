import { _post } from 'boot/axios'

const BASE_URL = {
  GETAUTH: '/auth/get-auth',
  GETALLAUTH: '/auth/get-all-auths'
}

export function getAuth(params) {
  return _post(BASE_URL.GETAUTH, params)
}

export function getAllAuth(params) {
  return _post(BASE_URL.GETALLAUTH, params)
}
