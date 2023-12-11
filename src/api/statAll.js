import { _post } from 'boot/axios'
import { ElMessage } from 'element-plus'

import { maxNumber } from 'src/util'
export const STATALL_URL = {
  GETJANDATA: '/statall/get-jan-data',
  GETCATEGORYDATA: '/statall/get-category-data',
  SEARCHMAKER: '/statall/search-maker',
  GETMONTHRANGE: '/statall/get-month-range',
  GETSCALEDATA: '/stat/get-scale-data',
  SETNOTICECATEGORY: '/statall/set-notice-category',
  GETNOTICECATEGORY: '/statall/get-notice-category',
  GETCATEGORYLIST: '/statall/get-category-list',
  GETTOPDATA: 'statall/get-top-data',
  GETCATEGORYMONTH: 'statall/get-category-month'
}
export function getJanData(params) {
  return _post(STATALL_URL.GETJANDATA, params)
}
export function getCategoryData(params) {
  return _post(STATALL_URL.GETCATEGORYDATA, params)
}
export function searchMaker(params) {
  return _post(STATALL_URL.SEARCHMAKER, params)
}
export function getMonthRange(params) {
  return _post(STATALL_URL.GETMONTHRANGE, params)
}
export function getScaleData(params) {
  if (
    (params.price_start && !maxNumber(params.price_start)) ||
    (params.price_end && !maxNumber(params.price_end))
  ) {
    ElMessage.warning('価格が最大値を超えています')

    return Promise.reject('')
  }
  return _post(STATALL_URL.GETSCALEDATA, params)
}
export function setNoticeCategory(params) {
  return _post(STATALL_URL.SETNOTICECATEGORY, params)
}
export function getNoticeCategory(params) {
  return _post(STATALL_URL.GETNOTICECATEGORY, params)
}
export function getCategoryList(params) {
  return _post(STATALL_URL.GETCATEGORYLIST, params)
}
export function getTopData(params) {
  return _post(STATALL_URL.GETTOPDATA, params)
}
export function getCategoryMonth(params) {
  return _post(STATALL_URL.GETCATEGORYMONTH, params)
}
