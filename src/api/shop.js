import { _post } from 'boot/axios'
import Validator from './validator'

export const SHOP_URL = {
  NOTICESHOPLIST: '/shop/get-notice-shop-list',
  ODERSHOP: '/shop/order-shop',
  DELETESHOP: '/shop/del-notice-shop',
  ADDNOTICESHOP: '/shop/add-notice',
  GETSHOPTRENDSALES: '/shop/get-shop-trend-sales',
  SEARCHSHOP: '/shop/search-shop',
  STRATEGYCOMPARE: '/shop/strategy-compare',
  NOTICESHOPDETAIL: '/shop/notice-shop-detail',
  GETSHOPTITLE: '/shop/get-shop-title',
  CATEGORYSALES: '/shop/notice-shop-category-sales',
  GETNOTICEINFO: '/shop/get-notice-info',
  GETTRACKDATA: 'shop/get-track-data'
}

export function noticeShopList(params) {
  return _post(SHOP_URL.NOTICESHOPLIST, params)
}

export function orderShop(params) {
  return _post(SHOP_URL.ODERSHOP, params)
}

export function deleteNoticeShop(params) {
  return _post(SHOP_URL.DELETESHOP, params)
}

export function addNoticeShop(params) {
  return _post(SHOP_URL.ADDNOTICESHOP, params)
}

export function getShopTrendSales(params) {
  const rules = [

    {
      key: 'platform_shop_codes',
      rules: ['noEmptyArr'],
      errorHandle: 'linkToParamsMissing'
    },
    {
      key: 'date_start',
      rules: ['dateIsSameOrBefore'],
      params: ['date_start', 'date_end'],
      errorHandle: 'errorParams'
    }

  ]

  if (params.date_type === 'day') {
    rules.push(
      {
        key: 'date_start',
        rules: ['dayRangInTwoMonth'],
        params: ['date_start', 'date_end'],
        errorHandle: 'errorParams'
      }
    )
  }

  const validator = new Validator(rules, params)
  const result = validator.validate()
  if (!result) {
    return Promise.reject() // need catch the error   like api().then().catch(()=>{ //do nothing //})
  }
  return _post(SHOP_URL.GETSHOPTRENDSALES, params)
}

export function searchShop(params) {
  if (params.last_30_sales_start !== '') {
    params.last_30_sales_start = params.last_30_sales_start * 1000
  }

  if (params.last_30_sales_end !== '') {
    params.last_30_sales_end = params.last_30_sales_end * 1000
  }

  const rules = [

    {
      key: 'price_start',
      rules: ['endIsBiggerThanStart'],
      params: ['price_start', 'price_end'],
      errorHandle: 'errorParams'
    },
    {
      key: 'last_30_sales_start',
      rules: ['endIsBiggerThanStart'],
      params: ['last_30_sales_start', 'last_30_sales_end'],
      errorHandle: 'errorParams'
    }

  ]
  const validator = new Validator(rules, params)
  const result = validator.validate()
  if (!result) {
    return Promise.reject()
  }

  return _post(SHOP_URL.SEARCHSHOP, params)
}

export function getStrategyCompare(params) {
  const rules = [

    {
      key: 'platform_shop_codes',
      rules: ['noEmptyArr'],
      errorHandle: 'linkToParamsMissing'
    },
    {
      key: 'date_start',
      rules: ['dateIsSameOrBefore'],
      params: ['date_start', 'date_end'],
      errorHandle: 'errorParams'
    }

  ]
  const validator = new Validator(rules, params)
  const result = validator.validate()
  if (!result) {
    return Promise.reject()
  }
  return _post(SHOP_URL.STRATEGYCOMPARE, params)
}
export function getShopDetail(params) {
  return _post(SHOP_URL.NOTICESHOPDETAIL, params)
}
export async function getShopTitle(params) {
  const res = await _post(SHOP_URL.GETSHOPTITLE, params)
  // if (res.data.code === 20000 && res.data.data.marketing_notice * 1 < 1) {
  //   router.push({ name: '404' })
  // }
  return res
}
export function getCategorySales(params) {
  const rules = [

    {
      key: 'platform_shop_code',
      rules: ['noEmpty'],
      errorHandle: 'linkToParamsMissing'
    },
    {
      key: 'date_start',
      rules: ['dateIsSameOrBefore'],
      params: ['date_start', 'date_end'],
      errorHandle: 'errorParams'
    }

  ]
  const validator = new Validator(rules, params)
  const result = validator.validate()
  if (!result) {
    return Promise.reject()
  }
  return _post(SHOP_URL.CATEGORYSALES, params)
}
export function getNoticeInfo(params) {
  return _post(SHOP_URL.GETNOTICEINFO, params)
}

export async function getShopTrackData(params) {
  const rules = [
    {
      key: 'required_params',
      rules: ['noEmpty'],
      params: ['platform_shop_code'],
      errorHandle: 'errorParams'
    }
  ]
  const validator = new Validator(rules, params)
  const result = validator.validate()
  if (!result) {
    return Promise.reject()
  }
  const res = await _post(SHOP_URL.GETTRACKDATA, params)
  return res
}
