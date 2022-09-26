import { _post } from 'boot/axios'

const MAKERGROWTH_URL = {
  GETCHILDCATEGORIES: '/maker-growth/get-category-infos',
  SAVENOTICEMAKER: '/maker-growth/save-notice-maker',
  GETMAKER: '/maker-growth/get-maker',
  GETDATA: '/maker-growth/get-data',
  GETINITCONDITION: '/maker-growth/get-init-condition',
  DLDATA: '/maker-growth/dl-data'
}

export function getChildCategories(params) {
  return _post(MAKERGROWTH_URL.GETCHILDCATEGORIES, params)
}
export function saveNoticeMaker(params) {
  return _post(MAKERGROWTH_URL.SAVENOTICEMAKER, params)
}

export function getMaker(params) {
  return _post(MAKERGROWTH_URL.GETMAKER, params)
}
export function getData(params) {
  return _post(MAKERGROWTH_URL.GETDATA, params)
}
export function getInitCondition(params) {
  return _post(MAKERGROWTH_URL.GETINITCONDITION, params)
}
export const { DLDATA } = MAKERGROWTH_URL
