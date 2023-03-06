import { _post } from 'boot/axios'

const SHOPINDEX_URL = {
  NOTICELIST: '/shop/notice-list'
}
export function noticeList(params) {
  return _post(SHOPINDEX_URL.NOTICELIST, params)
}
