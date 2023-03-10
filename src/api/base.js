import { _post } from 'boot/axios'

const BASE_URL = {
  GETAUTH: '/auth/get-auth'
}

export function getAuth(params) {
  return _post(BASE_URL.GETAUTH, params)
}
