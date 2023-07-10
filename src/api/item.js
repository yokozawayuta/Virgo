import { _post } from 'boot/axios'

import Validator from './validator'

export const ITEM_URL = {
  ITEMFOLDERLISTFOLDER: 'item/get-catalog-list',
  GETITEMLIST: 'item/get-item-list',
  ADDCATALOG: 'item/add-catalog',
  DELETECATALOG: 'item/delete-catalogs',
  ORDERCATALOG: 'item/order-catalog',
  RENAMECATALOG: 'item/rename-catalog',
  GETITEMINFO: 'item/get-item-info',
  SETTRACKITEM: 'item/set-track-item',
  SEARCHITEM: 'item/search-item',
  GETCATALOGS: 'item/get-catalogs',
  GETTRACKDATA: 'item/get-track-data',
  MOVEITEM: 'item/move-items',
  DELETEITEMS: 'item/delete-items',
  NOTICEITEMBYURL: 'item/notice-item-by-url',
  NOTICEITEMS: 'item/notice-items',
  GET_AMAZON_SHOP_SALES: 'item/get-amazon-shop-sales',
  GET_ASIN_GROUP_TREND_SALES: 'item/get-asin-group-trend-sales',
  GET_RELATION_ASINS: 'item/get-relation-asins',
  GET_ITEMS_TREND_PRICE: 'item/get-items-trend-price',
  GETITEMSTRENDSALES: 'item/get-items-trend-sales',
  GETITEMSTRENDRANK: 'item/get-items-trend-rank',
  GETITEMTRENDDETAIL: 'item/get-item-trend-detail',
  CATALOGTREND: 'item/get-catalog-trend'
}
export const RESPONSE_CODE_SUCCESS = 20000

export async function getCatalogList(params) {
  const res = await _post(ITEM_URL.ITEMFOLDERLISTFOLDER, params)
  return res
}
export async function getItemList(params) {
  const res = await _post(ITEM_URL.GETITEMLIST, params)
  if (res.data.code === RESPONSE_CODE_SUCCESS) {
    //
  }
  return res
}

export async function addCatalog(params) {
  const rules = [
    {
      key: 'required_params',
      rules: ['noEmpty'],
      params: ['catalog_title'],
      errorHandle: 'errorParams'
    }
  ]
  const validator = new Validator(rules, params)
  const result = validator.validate()
  if (!result) {
    return Promise.reject()
  }
  const res = await _post(ITEM_URL.ADDCATALOG, params)
  return res
}

export async function deleteCatalog(params) {
  const res = await _post(ITEM_URL.DELETECATALOG, params)
  return res
}

export async function orderCatalog(params) {
  const res = await _post(ITEM_URL.ORDERCATALOG, params)
  return res
}

export async function renameCatalog(params) {
  const res = await _post(ITEM_URL.RENAMECATALOG, params)
  return res
}
export function getItemInfo(params) {
  return _post(ITEM_URL.GETITEMINFO, params)
}

export async function setTrackItem(params) {
  const res = await _post(ITEM_URL.SETTRACKITEM, params)
  return res
}

export async function searchItem(params) {
  const res = await _post(ITEM_URL.SEARCHITEM, params)
  return res
}

export async function getCatalogs(params) {
  const res = await _post(ITEM_URL.GETCATALOGS, params)
  return res
}

export async function getItemTrackData(params) {
  const res = await _post(ITEM_URL.GETTRACKDATA, params)
  return res
}

export async function moveItem(params) {
  const res = await _post(ITEM_URL.MOVEITEM, params)
  return res
}

export async function deleteItems(params) {
  const res = await _post(ITEM_URL.DELETEITEMS, params)
  return res
}

export async function noticeItemByUrl(params) {
  const rules = [
    {
      key: 'required_params',
      rules: ['noEmpty'],
      params: ['item_url'],
      errorHandle: 'errorParams'
    },
    {
      key: 'item_url',
      rules: ['isUrl'],
      params: ['item_url'],
      errorHandle: 'errorUrl'
    }
  ]
  const validator = new Validator(rules, params)
  const result = validator.validate()
  if (!result) {
    return Promise.reject()
  }
  const res = await _post(ITEM_URL.NOTICEITEMBYURL, params)
  return res
}

export async function noticeItems(params) {
  const res = await _post(ITEM_URL.NOTICEITEMS, params)
  return res
}

export async function getAmazonShopSales(params) {
  const res = await _post(ITEM_URL.GET_AMAZON_SHOP_SALES, params)
  return res
}

export async function getAsinGroupTrendSales(params) {
  const res = await _post(ITEM_URL.GET_ASIN_GROUP_TREND_SALES, params)
  return res
}

export async function getRelationAsins(params) {
  const res = await _post(ITEM_URL.GET_RELATION_ASINS, params)
  return res
}

export async function getItemsTrendPrice(params) {
  const res = await _post(ITEM_URL.GET_ITEMS_TREND_PRICE, params)
  return res
}

export async function getItemsTrendSales(params) {
  const res = await _post(ITEM_URL.GETITEMSTRENDSALES, params)
  return res
}

export async function getItemsTrendRank(params) {
  const res = await _post(ITEM_URL.GETITEMSTRENDRANK, params)
  return res
}

export async function getItemTrendDetail(params) {
  const res = await _post(ITEM_URL.GETITEMTRENDDETAIL, params)
  return res
}

export async function getCatalogTrend(params) {
  const rules = [
    {
      key: 'required_params',
      rules: ['noEmpty'],
      params: ['market'],
      errorHandle: 'errorParams'
    },
    {
      key: 'required_params',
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
  const res = await _post(ITEM_URL.CATALOGTREND, params)
  return res
}
