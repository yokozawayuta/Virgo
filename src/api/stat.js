import { _post } from 'boot/axios'

const STAT_URL = {
  SEARCHSHOP: '/stat/search-shop',
  SEARCHMAKER: '/stat/search-maker',
  GETTAGS: '/stat/get-tags',
  GETTRENDDATA: '/stat/get-trend-data'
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
