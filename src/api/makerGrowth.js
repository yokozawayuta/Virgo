import { _post } from 'boot/axios'

const MAKERGROWTH_URL = {
  GETCHILDCATEGORIES: '/maker-growth/get-category-infos',
  SAVENOTICEMAKER: '/maker-growth/save-notice-maker',
  GETMAKER: '/maker-growth/get-maker',
  GETDATA: '/maker-growth/get-data',
  GETINITCONDITION: '/maker-growth/get-init-condition',
  DLDATA: '/api/maker-growth/dl-data',
  ERRORURL: `${process.env.BASEURL}/analysis/error`
}

// market为amazon时特殊处理其值
// market（amazon）+ amazontree（0） = amazon
// market （amazon） + amazontree（1） = amazontree
function reGenMarketValue(params) {
  if (params.market === 'amazon' && params.amazontree === 1) {
    params.market = 'amazontree'
  }
  delete params.amazontree
  return params
}

export function getChildCategories(params) {
  params = reGenMarketValue(params)
  return _post(MAKERGROWTH_URL.GETCHILDCATEGORIES, params)
}
export function saveNoticeMaker(params) {
  return _post(MAKERGROWTH_URL.SAVENOTICEMAKER, params)
}

export function getMaker(params) {
  return _post(MAKERGROWTH_URL.GETMAKER, params)
}
export function getData(params) {
  params = reGenMarketValue(params)
  params.type = 'maker'
  return _post(MAKERGROWTH_URL.GETDATA, params)
}
export function getInitCondition(params) {
  params = reGenMarketValue(params)
  params.type = 'maker'
  return _post(MAKERGROWTH_URL.GETINITCONDITION, params)
}

export function dlData(params) {
  params = reGenMarketValue(params)
  params.type = 'maker'
  let query = ''
  Object.keys(params).forEach((key) => {
    query += 'data[' + key + ']=' + params[key] + '&'
  })

  query += 'data[error_url]=' + MAKERGROWTH_URL.ERRORURL
  window.open(`${process.env.BASEURL}${MAKERGROWTH_URL.DLDATA}?${query}`)
}
