import { _post } from 'boot/axios'
export const MARKETING_URL = {
  NOTICESHOPLIST: '/marketing/notice-shop-list',
  ODERSHOP: '/marketing/order-shop',
  DELETESHOP: '/marketing/del-notice-shop',
  ADDNOTICESHOP: '/marketing/notice-shop',
  SHOPADANALYSIS: '/marketing/notice-shop-ad-analysis'
}
export function noticeShopList(params) {
  return _post(MARKETING_URL.NOTICESHOPLIST, params)
}

export function orderShop(params) {
  return _post(MARKETING_URL.ODERSHOP, params)
}

export function deleteNoticeShop(params) {
  return _post(MARKETING_URL.DELETESHOP, params)
}

export function addNoticeShop(params) {
  return _post(MARKETING_URL.ADDNOTICESHOP, params)
}
export function shopAdsAnalysis(params) {
  return _post(MARKETING_URL.SHOPADANALYSIS, params)
}
