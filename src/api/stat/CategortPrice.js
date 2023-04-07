import { _post } from 'boot/axios'
const CATEGORYPRICE_URL = {
  GETDEFAULTMAXPRICE: '/stat/get-default-max-price',
  GETPRICEDIFFERDATA: '/stat/get-price-differ-data',
  GETTRENDDATA: '/stat/get-trend-data',
  GETSCALEDATA: '/stat/get-scale-data',
  SEARCHMAKER: '/stat/search-maker',
  SAVEECREPORTITEM: '/stat/save-ec-report-item'
}

export function getDefaultMaxPrice(params) {
  return _post(CATEGORYPRICE_URL.GETDEFAULTMAXPRICE, params)
}
export function getPriceDifferData(params) {
  return _post(CATEGORYPRICE_URL.GETPRICEDIFFERDATA, params)
}
export function getTrendData(params) {
  return _post(CATEGORYPRICE_URL.GETTRENDDATA, params)
}
export function getScaleData(params) {
  return _post(CATEGORYPRICE_URL.GETSCALEDATA, params)
}
export function searchMaker(params) {
  return _post(CATEGORYPRICE_URL.SEARCHMAKER, params)
}
export function saveEcReportItem(params) {
  return _post(CATEGORYPRICE_URL.SAVEECREPORTITEM, params)
}
