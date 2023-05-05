import { _post } from 'boot/axios'

export const SHOP_URL = {
  GETITEMLISTTRACK: '/shop/get-item-list-track',
  GETITEMLIST: '/shop/get-item-list',
  GETCOMPARESHOPITEMS: '/shop/get-compare-shop-items',
  MARKETINGTRACK: '/marketing/track',
  GETSALESTOTAL: '/shop/get-sales-total',
  GETTOPITEMLIST: '/marketing/get-top-item-list'
}
//  改名追击， 价格追击列表
export function getItemListTrack(params) {
  return _post(SHOP_URL.GETITEMLISTTRACK, params)
}
//  改名追击， 价格追击列表
export function getItemList(params) {
  return _post(SHOP_URL.GETITEMLIST, params)
}
// 获取店铺比较商品数据
export function getCompareShopItems(params) {
  return _post(SHOP_URL.GETCOMPARESHOPITEMS, params)
}
// 获取店铺追击数据
export function getTrack(params) {
  return _post(SHOP_URL.MARKETINGTRACK, params)
}
// 获取构造分析
export function getSalesTotal(params) {
  return _post(SHOP_URL.GETSALESTOTAL, params)
}
// 获取商品别广告解析
export function getTopItemList(params) {
  return _post(SHOP_URL.GETTOPITEMLIST, params)
}
