import { _post } from 'boot/axios'

const MAKERGROWNTH_URL = {
  GETCHILDCATEGORIES: '/maker-growth/get-child-categories',
  SAVENOTICEMAKER: '/maker-growth/save-notice-maker',
  GETMAKER: '/maker-growth/get-maker'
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
