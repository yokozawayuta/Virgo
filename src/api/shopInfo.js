import { _post } from 'boot/axios'

const SHOPINFO_URL = {
  GETSHOPINFO: '/shop/get-shop-info'
}
export function getShopInfo(params) {
  return _post(SHOPINFO_URL.GETSHOPINFO, params)
}
