import { _post } from 'boot/axios'

export const SHOP_URL = {
  GETITEMLISTTRACK: '/shop/get-item-list-track',
  GETITEMLIST: '/shop/get-item-list',
  GETCOMPARESHOPITEMS: '/shop/get-compare-shop-items'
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
