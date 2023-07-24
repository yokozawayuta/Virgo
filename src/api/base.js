import { _post } from 'boot/axios'

const BASE_URL = {
  GETALLAUTH: '/auth/get-all-auths'
}

export function getAllAuth(params) {
  return _post(BASE_URL.GETALLAUTH, params)
}
