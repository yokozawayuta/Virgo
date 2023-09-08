import { _post } from 'boot/axios'
import { ElMessage } from 'element-plus'

import { maxNumber } from 'src/util'
import { close, open } from 'src/util/loading'

export const STAT_URL = {
  SEARCHSHOP: '/stat/search-shop',
  SEARCHMAKER: '/stat/search-maker',
  GETTAGS: '/stat/get-tags',
  GETTRENDDATA: '/stat/get-trend-data',
  GETDATERANGE: '/stat/get-date-range',
  GETSCALEDATA: '/stat/get-scale-data',
  GETDEFAULTMAXPRICE: '/stat/get-default-max-price',
  GETPRICEDIFFERDATA: '/stat/get-price-differ-data',
  SAVEECREPORTITEM: '/stat/save-ec-report-item',
  GETJANINFO: '/stat/get-jan-info'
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
  open()
  if (
    ['shop', 'item', 'jan', 'asin'].includes(params.segment_type) &&
    !params.cid_path &&
    !(
      params.maker_title ||
      params.unique_shop_code ||
      params.item_keyword ||
      params.shop_title
    )
  ) {
    ElMessage.warning('ジャンルを選択してください。')
    close()
    return Promise.reject('')
  }
  return _post(STAT_URL.GETTRENDDATA, params).finally(() => {
    close()
  })
}
export function getDateRange(params) {
  return _post(STAT_URL.GETDATERANGE, params)
}

export function getScaleData(params) {
  open()
  if (
    ['shop', 'item'].includes(params.segment_type) &&
    !params.cid_path &&
    !(
      params.maker_title ||
      params.unique_shop_code ||
      params.item_keyword ||
      params.shop_title
    )
  ) {
    ElMessage.warning('ジャンルを選択してください。')
    close()
    return Promise.reject('')
  }
  if (
    (params.price_start && !maxNumber(params.price_start)) ||
    (params.price_end && !maxNumber(params.price_end))
  ) {
    ElMessage.warning('価格が最大値を超えています')
    close()
    return Promise.reject('')
  }
  return _post(STAT_URL.GETSCALEDATA, params).finally(() => {
    close()
  })
}
export function getDefaultMaxPrice(params) {
  return _post(STAT_URL.GETDEFAULTMAXPRICE, params)
}
export function getPriceDifferData(params) {
  open()
  return _post(STAT_URL.GETPRICEDIFFERDATA, params).finally(() => {
    close()
  })
}
export function saveEcReportItem(params) {
  return _post(STAT_URL.SAVEECREPORTITEM, params)
}
export function getJanInfo(params) {
  return _post(STAT_URL.GETJANINFO, params)
}
