import { _post } from 'boot/axios'

export const SHOP_URL = {
  GETITEMLISTTRACK: '/shop/get-item-list-track'
}
//  改名追击， 价格追击列表
export function getItemListTrack(params) {
  return _post(SHOP_URL.GETITEMLISTTRACK, params)
}
