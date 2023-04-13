import { _post } from 'boot/axios'

export const STAT_URL = {
  SEARCHSHOP: '/stat/search-shop',
  SEARCHMAKER: '/stat/search-maker',
  GETTAGS: '/stat/get-tags',
  GETTRENDDATA: '/stat/get-trend-data',
  GETDATERANGE: '/stat/get-date-range',
  GETSCALEDATA: '/stat/get-scale-data'
}
export function searchShop(params) {
  return _post(STAT_URL.SEARCHSHOP, params)
}

export function searchMaker(params) {
  return _post(STAT_URL.SEARCHMAKER, params)
}
export function getTags(params) {
  return _post(STAT_URL.GETTAGS, params)
}
export function getTrendData(params) {
  return _post(STAT_URL.GETTRENDDATA, params)
}
export function getDateRange(params) {
  return _post(STAT_URL.GETDATERANGE, params)
}

export function getScaleData(params) {
  return _post(STAT_URL.GETSCALEDATA, params)
}
