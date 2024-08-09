import { _post } from '@/boot/axios'

export const SHOP_URL = {
  NOTICESHOPLIST: '/shop/get-notice-shop-list',
  ORDERSHOP: '/shop/order-shop',
  DELETESHOP: '/shop/del-notice-shop',
  ADDNOTICESHOP: '/shop/add-notice',
  GETSHOPTRENDSALES: '/shop/get-shop-trend-sales',
  SEARCHSHOP: '/shop/search-shop',
  STRATEGYCOMPARE: '/shop/strategy-compare',
  NOTICESHOPDETAIL: '/shop/notice-shop-detail',
  GETSHOPTITLE: '/shop/get-shop-title',
  CATEGORYSALES: '/shop/notice-shop-category-sales',
  GETNOTICEINFO: '/shop/get-notice-info',
  GETMARKETINGNOTICEINFO: '/marketing/get-notice-info'
}

export function noticeShopList(params) {
  return _post(SHOP_URL.NOTICESHOPLIST, params)
}

export function orderShop(params) {
  return _post(SHOP_URL.ORDERSHOP, params)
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
  if (params.last_30_sales_start !== '') {
    params.last_30_sales_start = params.last_30_sales_start * 1000
  }

  if (params.last_30_sales_end !== '') {
    params.last_30_sales_end = params.last_30_sales_end * 1000
  }
  return _post(SHOP_URL.SEARCHSHOP, params)
}

export function getStrategyCompare(params) {
  return _post(SHOP_URL.STRATEGYCOMPARE, params)
}
export function getShopDetail(params) {
  return _post(SHOP_URL.NOTICESHOPDETAIL, params)
}
export async function getShopTitle(params) {
  const res = await _post(SHOP_URL.GETSHOPTITLE, params)
  // if (res.data.code === 20000 && res.data.data.marketing_notice * 1 < 1) {
  //   router.push({ name: '404' })
  // }
  return res
}
export function getCategorySales(params) {
  return _post(SHOP_URL.CATEGORYSALES, params)
}
export function getNoticeInfo(params) {
  return _post(SHOP_URL.GETNOTICEINFO, params)
}
export function getMarketingNoticeInfo(params) {
  return _post(SHOP_URL.GETMARKETINGNOTICEINFO, params)
}
