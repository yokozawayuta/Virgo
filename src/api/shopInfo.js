import { _post } from 'boot/axios'

const SHOPINFO_URL = {
  GETSHOPINFO: '/shop/get-shop-info',
  GETCATEGORY: '/shop/get-category'
}
export function getShopInfo(params) {
  return _post(SHOPINFO_URL.GETSHOPINFO, params)
}
export function getCategory(params) {
  return _post(SHOPINFO_URL.GETCATEGORY, params)
}
