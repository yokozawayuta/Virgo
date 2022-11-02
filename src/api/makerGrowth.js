import { _post } from 'boot/axios'
import { cloneDeep } from 'lodash'

const MAKERGROWTH_URL = {
  GETCHILDCATEGORIES: '/growth/get-category-infos',
  SAVENOTICEMAKER: '/growth/save-notice-maker',
  GETMAKER: '/growth/get-maker',
  GETDATA: '/growth/get-data',
  GETINITCONDITION: '/growth/get-init-condition',
  DLDATA: '/api/growth/dl-data',
  DLDATA2: '/growth/dl-data',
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
  const paramsTmp = cloneDeep(params)
  if (paramsTmp.shop_id) {
    paramsTmp.shop_id = paramsTmp.shop_id.split('_')[1]
  }
  return _post(MAKERGROWTH_URL.GETDATA, paramsTmp)
}
export function getInitCondition(params) {
  params = reGenMarketValue(params)
  params.type = 'maker'
  return _post(MAKERGROWTH_URL.GETINITCONDITION, params)
}

export function dlDataByHref(params) {
  params = reGenMarketValue(params)
  if (params.mkname) {
    params.mkname = encodeURIComponent(params.mkname)
  }

  let query = ''
  Object.keys(params).forEach((key) => {
    query += 'data[' + key + ']=' + params[key] + '&'
  })

  query += 'data[error_url]=' + MAKERGROWTH_URL.ERRORURL
  window.open(`${process.env.BASEURL}${MAKERGROWTH_URL.DLDATA}?${query}`)
}

export function isSupported(responseType) {
  if (typeof XMLHttpRequest === 'undefined') {
    return false
  }
  const xhr = new XMLHttpRequest()
  xhr.open('GET', '/')
  try {
    xhr.responseType = responseType.toLowerCase()
  } catch (e) {
    return false
  }
  const x = xhr.responseType === responseType.toLowerCase()
  // response type support detected, move on..
  if (x) {
    if (window[responseType]) {
      return x
    } else {
      return false
    }
  } else {
    return x
  }
}

export function dlData(params) {
  params = reGenMarketValue(params)
  const paramsTmp = cloneDeep(params)
  if (paramsTmp.shop_id) {
    paramsTmp.shop_id = paramsTmp.shop_id.split('_')[1]
  }
  return _post(MAKERGROWTH_URL.DLDATA2, paramsTmp, {
    headers: { 'X-Requested-With': 'XMLHttpRequest' },
    responseType: 'arraybuffer',
    timeout: 180000
  })
}
