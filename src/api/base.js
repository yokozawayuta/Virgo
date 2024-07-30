import { _post } from '@/boot/axios'

export const BASE_URL = {
  GETALLAUTH: '/auth/get-all-auths',
  NOTICE: 'site/get-notice',
  GETNOTICELIST: 'site/get-notice-list'
}

export function getAllAuth(params) {
  return _post(BASE_URL.GETALLAUTH, params)
}

export function getNotices(params) {
  return _post(BASE_URL.NOTICE, params)
}

export function getNoticeList(params) {
  return _post(BASE_URL.GETNOTICELIST, params)
}
