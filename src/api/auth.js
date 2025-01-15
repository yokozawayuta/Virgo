import { _post } from '@/boot/axios'

const AUTH_URL = {
  LOGIN: '/login'
}

export function postAuthLogin(params) {
  return _post(AUTH_URL.LOGIN, params)
}
