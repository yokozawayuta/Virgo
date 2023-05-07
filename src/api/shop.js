import { _post } from 'boot/axios'
export const SHOP_URL = {
  NOTICESHOPLIST: '/shop/get-notice-shop-list',
  ODERSHOP: '/shop/order-shop',
  DELETESHOP: '/shop/del-notice-shop',
  ADDNOTICESHOP: '/shop/notice-shop',
  GETSHOPTRENDSALES: '/shop/get-shop-trend-sales',
  SEARCHSHOP: '/shop/search-shop'
}
export function noticeShopList(params) {
  return _post(SHOP_URL.NOTICESHOPLIST, params)
}

export function orderShop(params) {
  return _post(SHOP_URL.ODERSHOP, params)
}

export function deleteNoticeShop(params) {
  return _post(SHOP_URL.DELETESHOP, params)
}

export function addNoticeShop(params) {
  return _post(SHOP_URL.ADDNOTICESHOP, params)
}
export function getShopTrendSales(params) {
  return _post(SHOP_URL.GETSHOPTRENDSALES, params)
}
export function searchShop(params) {
  return _post(SHOP_URL.SEARCHSHOP, params)
}
