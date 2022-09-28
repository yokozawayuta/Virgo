import { _post } from 'boot/axios'

const BASE_URL = {
  GETAUTH: '/maker-growth/get-auth'
}

export function getAuth(params) {
  return _post(BASE_URL.GETAUTH, params)
}
