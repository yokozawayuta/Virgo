import { _post } from 'boot/axios'

const BASE_URL = {
  GETAUTH: ''
}

export function getAuth(params) {
  return _post(BASE_URL.GETAUTH, params)
}
