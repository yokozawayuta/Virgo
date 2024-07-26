import { _post } from '@/boot/axios'

const SHOPGROWTH_URL = {
  SAVENOTICESHOP: '/growth/save-notice-shop',
  GETSHOP: '/growth/get-shop',
  GETINITCONDITION: '/growth/get-init-condition'
}
// market为amazon时特殊处理其值
// market（amazon）+ amazontree（0） = amazon
// market （amazon） + amazontree（1） = amazontree
function reGenMarketValue(params) {
  if (params.market === 'amazon' && params.amazontree === 1) {
    params.market = 'amazontree'
  }
  delete params.amazontree
  return params
}
export function saveNoticeShop(params) {
  return _post(SHOPGROWTH_URL.SAVENOTICESHOP, params)
}

export function getShop(params) {
  return _post(SHOPGROWTH_URL.GETSHOP, params)
}

export function getInitCondition(params) {
  params = reGenMarketValue(params)
  params.type = 'shop'
  return _post(SHOPGROWTH_URL.GETINITCONDITION, params)
}
