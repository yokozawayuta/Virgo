import { _post } from 'boot/axios'
export const MARKETING_URL = {
  NOTICESHOPLIST: '/marketing/get-notice-shop-list',
  ODERSHOP: '/marketing/order-shop',
  DELETESHOP: '/marketing/del-notice-shop',
  ADDNOTICESHOP: '/marketing/notice-shop',
  SHOPADANALYSIS: '/marketing/notice-shop-ad-analysis',
  RAKUTENEVENT: '/marketing/rakuten-event',
  SEARCHSHOP: '/marketing/search-shop'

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

export function getRakutenEvent(params) {
  return _post(MARKETING_URL.RAKUTENEVENT, params)
}

export function searchShop(params) {
  return _post(MARKETING_URL.SEARCHSHOP, params)
}
