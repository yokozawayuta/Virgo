import { _post } from 'boot/axios'
import Validator from './validator'
export const MARKETING_URL = {
  NOTICESHOPLIST: '/marketing/get-notice-shop-list',
  ODERSHOP: '/marketing/order-shop',
  DELETESHOP: '/marketing/del-notice-shop',
  ADDNOTICESHOP: '/marketing/add-notice',
  SHOPADANALYSIS: '/marketing/notice-shop-ad-analysis',
  RAKUTENEVENT: '/marketing/rakuten-event',
  SEARCHSHOP: '/marketing/search-shop',
  SHOPADDETAIL: '/marketing/notice-shop-ad-detail',
  SHOPITEMADDETAIL: '/marketing/notice-shop-item-ad-detail'

}
export function noticeShopList(params) {
  return _post(MARKETING_URL.NOTICESHOPLIST, params)
}

export function orderShop(params) {
  return _post(MARKETING_URL.ODERSHOP, params)
}

export function deleteNoticeShop(params) {
  return _post(MARKETING_URL.DELETESHOP, params)
}

export function addNoticeShop(params) {
  return _post(MARKETING_URL.ADDNOTICESHOP, params)
}
export function shopAdsAnalysis(params) {
  const rules = [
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
  return _post(MARKETING_URL.SHOPADANALYSIS, params)
}

export function getRakutenEvent(params) {
  return _post(MARKETING_URL.RAKUTENEVENT, params)
}

export function searchShop(params) {
  if (params.cur_month_sales_start !== '') {
    params.cur_month_sales_start = params.cur_month_sales_start * 1000
  }

  const rules = [
    {
      key: 'explosive_index_start',
      rules: ['endIsBiggerThanStart'],
      params: ['explosive_index_start', 'explosive_index_end'],
      errorHandle: 'errorParams'
    }

  ]
  const validator = new Validator(rules, params)
  const result = validator.validate()
  if (!result) {
    return Promise.reject()
  }
  return _post(MARKETING_URL.SEARCHSHOP, params)
}

export function noticeShopAdDetail(params) {
  const rules = [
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
  return _post(MARKETING_URL.SHOPADDETAIL, params)
}

export function noticeShopItemAdDetail(params) {
  return _post(MARKETING_URL.SHOPITEMADDETAIL, params)
}
