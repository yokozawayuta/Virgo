import { _post } from 'boot/axios'

const MAKERGROWNTH_URL = {
  GETCHILDCATEGORIES: '/maker-growth/get-child-categories',
  SAVENOTICEMAKER: '/maker-growth/save-notice-maker',
  GETMAKER: '/maker-growth/get-maker',
  GETDATA: '/maker-growth/get-data',
  GETINITCONDITION: '/maker-growth/get-init_condition',
  DLDATA: '/maker-growth/dl-data'
}

export function getChildCategories(params) {
  return _post(MAKERGROWNTH_URL.GETCHILDCATEGORIES, params)
}
export function saveNoticeMaker(params) {
  return _post(MAKERGROWNTH_URL.SAVENOTICEMAKER, params)
}

export function getMaker(params) {
  return _post(MAKERGROWNTH_URL.GETMAKER, params)
}
export function getData(params) {
  return _post(MAKERGROWNTH_URL.GETDATA, params)
}
export function getInitCondition(params) {
  return _post(MAKERGROWNTH_URL.GETINITCONDITION, params)
}
export const { DLDATA } = MAKERGROWNTH_URL
