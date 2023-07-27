import { _post } from 'boot/axios'

import { $t } from 'src/boot/i18n'
import { messageBox } from 'src/util/messagebox'

import Validator from '../validator'

export const SHOP_URL = {
  GETITEMLISTTRACK: '/shop/get-item-list-track',
  GETITEMLIST: '/shop/get-item-list',
  GETCOMPARESHOPITEMS: '/shop/get-compare-shop-items',
  MARKETINGTRACK: '/marketing/get-track-data',
  GETTRACKDATA: '/shop/get-track-data',
  GETSALESTOTAL: '/shop/get-sales-total',
  GETTOPITEMLIST: '/marketing/get-top-item-list',
  GETANALYSISITEMAD: '/marketing/get-analysis-item-ad',
  GETANALYSISITEMDETAIL: '/marketing/get-analysis-item-detail',
  GETANALYSISITEMList: '/marketing/get-analysis-item-list',
  GETSHOPSCALESALES: '/shop/get-shop-scale-sales',
  GETTRENDDETAIL: '/shop/get-trend-detail',
  NOTICESHOPITEM: '/shop/notice-shop-item',
  GETDATERANGE: '/auth/get-date-range',
  GETAMAZONITEMTREND: '/shop/get-amazon-item-trend'
}
//  改名追击， 价格追击列表
export function getItemListTrack(params) {
  return _post(SHOP_URL.GETITEMLISTTRACK, params)
}
//  店铺详细
export function getItemList(params) {
  return _post(SHOP_URL.GETITEMLIST, params)
}
// 获取店铺比较商品数据
export function getCompareShopItems(params) {
  return _post(SHOP_URL.GETCOMPARESHOPITEMS, params)
}
// 获取店铺追击数据
export function getTrackData(params) {
  const rules = [
    {
      key: 'date_start',
      rules: ['dateIsSameOrBefore'],
      params: ['date_start', 'date_end'],
      errorHandle: () => {
        messageBox($t('$compare_info7'))
      }
    },
    {
      key: 'date_start',
      rules: ['dayRangIn14Month'],
      params: ['date_start', 'date_end'],
      errorHandle: () => {
        messageBox($t('$compare_info6'))
      }
    }
  ]
  const validator = new Validator(rules, params)
  const result = validator.validate()
  if (!result) {
    return Promise.reject()
  }
  return _post(SHOP_URL.GETTRACKDATA, params)
}
// 获取marketing店铺追击数据
export function getTrack(params) {
  const rules = [
    {
      key: ' date_start',
      rules: ['dateIsSameOrBefore'],
      params: ['date_start', 'date_end'],
      errorHandle: () => {
        messageBox($t('$compare_info7'))
      }
    },
    {
      key: 'date_start',
      rules: ['dayRangIn14Month'],
      params: ['date_start', 'date_end'],
      errorHandle: () => {
        messageBox($t('$compare_info6'))
      }
    }
  ]
  const validator = new Validator(rules, params)
  const result = validator.validate()
  if (!result) {
    return Promise.reject()
  }
  return _post(SHOP_URL.MARKETINGTRACK, params)
}
// 获取构造分析
export function getSalesTotal(params) {
  return _post(SHOP_URL.GETSALESTOTAL, params)
}
// 获取商品别广告解析
export function getTopItemList(params) {
  return _post(SHOP_URL.GETTOPITEMLIST, params)
}
// 获取店铺详细下商品别下钻 商品广告
export function getAnalysisItemAd(params) {
  const rules = [
    {
      key: ' date_start',
      rules: ['dateIsSameOrBefore'],
      params: ['date_start', 'date_end'],
      errorHandle: () => {
        messageBox($t('$compare_info7'))
      }
    },
    {
      key: ' date_start',
      rules: ['dayRangIn14Month'],
      params: ['date_start', 'date_end'],
      errorHandle: () => {
        messageBox($t('$compare_info6'))
      }
    }
  ]
  const validator = new Validator(rules, params)
  const result = validator.validate()
  if (!result) {
    return Promise.reject()
  }
  return _post(SHOP_URL.GETANALYSISITEMAD, params)
}
// 获取店铺详细下商品别下钻 广告解析
export function getAnalysisItemDetail(params) {
  const rules = [
    {
      key: ' date_start',
      rules: ['dateIsSameOrBefore'],
      params: ['date_start', 'date_end'],
      errorHandle: () => {
        messageBox($t('$compare_info7'))
      }
    },
    {
      key: 'date_start',
      rules: ['dayRangIn14Month'],
      params: ['date_start', 'date_end'],
      errorHandle: () => {
        messageBox($t('$compare_info6'))
      }
    }
  ]
  const validator = new Validator(rules, params)
  const result = validator.validate()
  if (!result) {
    return Promise.reject()
  }
  return _post(SHOP_URL.GETANALYSISITEMDETAIL, params)
}
// 获取店铺详细下广告解析下 商品别广告解析
export function getAnalysisItemList(params) {
  return _post(SHOP_URL.GETANALYSISITEMList, params)
}
// 获取店铺情势详细日，月接口
export function getTrendDetail(params) {
  return _post(SHOP_URL.GETTRENDDETAIL, params)
}
// 获取比较店铺类目
export function getShopScaleSales(params) {
  const rules = [
    {
      key: ' date_start',
      rules: ['dateIsSameOrBefore'],
      params: ['date_start', 'date_end'],
      errorHandle: () => {
        messageBox($t('$compare_info7'))
      }
    }
  ]
  const validator = new Validator(rules, params)
  const result = validator.validate()
  if (!result) {
    return Promise.reject()
  }
  return _post(SHOP_URL.GETSHOPSCALESALES, params)
}
// 关注\取消关注商品接口
export function noticeShopItem(params) {
  return _post(SHOP_URL.NOTICESHOPITEM, params)
}
// 关注\取消关注商品接口
export function getDateRange(params) {
  return _post(SHOP_URL.GETDATERANGE, params)
}
// 亚马逊店铺商品详细
export function getAmazonItemTrend(params) {
  const rules = [
    {
      key: ' date_start',
      rules: ['dateIsSameOrBefore'],
      params: ['date_start', 'date_end'],
      errorHandle: () => {
        messageBox($t('$compare_info7'))
      }
    }
  ]
  const validator = new Validator(rules, params)
  const result = validator.validate()
  if (!result) {
    return Promise.reject()
  }
  return _post(SHOP_URL.GETAMAZONITEMTREND, params)
}
