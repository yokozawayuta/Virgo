import { _post } from 'boot/axios'

const MAKERGROWTH_URL = {
  SAVENOTICESHOP: '/growth/save-notice-shop',
  GETSHOP: '/growth/get-shop'
}

export function saveNoticeShop(params) {
  return _post(MAKERGROWTH_URL.SAVENOTICESHOP, params)
}

export function getShop(params) {
  return _post(MAKERGROWTH_URL.GETSHOP, params)
}
