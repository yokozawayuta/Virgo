import { _post } from '@/boot/axios'

export const PURCHASE_URL = {
  GETPURCHASELIST: '/purchase/get-purchase-list',
  QUERYPARAM:'/purchase/query-param',
  SAVEPARAM:'/purchase/save-param',
  GETLIMIT: '/purchase/get-limit'
}

export async function getPurchaseList(params) {
  return await _post(PURCHASE_URL.GETPURCHASELIST, params)
}
export async function queryParam(params) {
  return await _post(PURCHASE_URL.QUERYPARAM, params)
}
export async function saveParam(params) {
  return await _post(PURCHASE_URL.SAVEPARAM, params)
}
export async function getLimit(params) {
  return await _post(PURCHASE_URL.GETLIMIT, params)
}
