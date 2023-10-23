import { _post } from 'boot/axios'

const RANK_URL = {
  GETINDEXDATA: '/rank/get-index-data',
  GETSEARCHCOUNT: '/rank/get-search-count',
  GETITEMSALES: '/rank/get-item-sales',
  GETKEYWORDDATA: '/rank/get-keyword-data'
}
export function getIndexData(params) {
  return _post(RANK_URL.GETINDEXDATA, params)
}
export function getSearchCount(params) {
  return _post(RANK_URL.GETSEARCHCOUNT, params)
}
export function getItemSales(params) {
  return _post(RANK_URL.GETITEMSALES, params)
}
export function getKeywordData(params) {
  return _post(RANK_URL.GETKEYWORDDATA, params)
}
