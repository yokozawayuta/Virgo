import { _post } from 'boot/axios'

const STAT_URL = {
  SEARCHSHOP: '/stat/search-shop',
  SEARCHMAKER: '/stat/search-maker',
  GETTAGS: '/stat/get-tags',
  GETTRENDDATA: '/stat/get-trend-data',
  GETDATERANGE: '/stat/get-date-range',
  ERRORURL: `${process.env.BASEURL}/v/error`,
  GETTRENDDATA2: 'api/stat/get-trend-data',
  GETSCALEDATA: '/stat/get-scale-data',
  GETSCALEDATA2: 'api/stat/get-scale-data'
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

export function dlTrendData(params) {
  return _post(STAT_URL.GETTRENDDATA, params, {
    headers: { 'X-Requested-With': 'XMLHttpRequest' },
    responseType: 'arraybuffer',
    timeout: 180000
  })
}

export function dlTrendDataByHref(params) {
  let query = ''
  Object.keys(params).forEach((key) => {
    query += 'data[' + key + ']=' + params[key] + '&'
  })

  query += 'data[error_url]=' + STAT_URL.ERRORURL
  window.open(`${process.env.BASEURL}${STAT_URL.GETTRENDDATA2}?${query}`)
}

export function dlScaleData(params) {
  return _post(STAT_URL.GETSCALEDATA, params, {
    headers: { 'X-Requested-With': 'XMLHttpRequest' },
    responseType: 'arraybuffer',
    timeout: 180000
  })
}

export function dlScaleDataByHref(params) {
  let query = ''
  Object.keys(params).forEach((key) => {
    query += 'data[' + key + ']=' + params[key] + '&'
  })

  query += 'data[error_url]=' + STAT_URL.ERRORURL
  window.open(`${process.env.BASEURL}${STAT_URL.GETSCALEDATA2}?${query}`)
}

export function getScaleData(params) {
  return _post(STAT_URL.GETSCALEDATA, params)
}
