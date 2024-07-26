import { cloneDeep } from 'lodash'

import { _post } from '@/boot/axios'

export const MAKERGROWTH_URL = {
  GETCHILDCATEGORIES: '/growth/get-category-infos',
  SAVENOTICEMAKER: '/growth/save-notice-maker',
  GETMAKER: '/growth/get-maker',
  GETDATA: '/growth/get-data',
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

export function getChildCategories(params) {
  params = reGenMarketValue(params)
  return _post(MAKERGROWTH_URL.GETCHILDCATEGORIES, params)
}
export function saveNoticeMaker(params) {
  return _post(MAKERGROWTH_URL.SAVENOTICEMAKER, params)
}

export function getMaker(params) {
  return _post(MAKERGROWTH_URL.GETMAKER, params)
}
export function getData(params) {
  params = reGenMarketValue(params)
  const paramsTmp = cloneDeep(params)
  if (paramsTmp.shop_id) {
    paramsTmp.shop_id = paramsTmp.shop_id.split('_')[1]
  }
  return _post(MAKERGROWTH_URL.GETDATA, paramsTmp)
}
export function getInitCondition(params) {
  params = reGenMarketValue(params)
  params.type = 'maker'
  return _post(MAKERGROWTH_URL.GETINITCONDITION, params)
}
