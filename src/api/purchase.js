import { _post } from '@/boot/axios'

export const PURCHASE_URL = {
  SAVE_PARAM: 'purchase/save-param',
  QUERY_PARAM: 'purchase/query-param',
  DONWLOADBYJANSCODE: 'purchase/download-csv-by-jan',
}

export function saveParam(params) {
  return _post(PURCHASE_URL.SAVE_PARAM, params)
}

export function queryParam(params) {
  return _post(PURCHASE_URL.QUERY_PARAM, params)
}

export function getPurchaseList(params) {
  return _post(PURCHASE_URL.DONWLOADBYJANSCODE, params)
}

