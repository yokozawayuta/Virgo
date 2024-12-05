import { _post } from 'boot/axios'

export const SEO_URL = {
  GET_SEO_ITEMS: 'seo/get-seo-items',
  SET_SEO_ITEMS: 'seo/set-seo-items',
  SET_SEO_ITEM_BY_URL: 'seo/set-seo-item-by-url',
  DELETE_SEO_ITEMS: 'seo/delete-seo-items',
  DELETE_SEO_KEYWORDS: 'seo/delete-seo-keywords',
  UPDATE_SEO_GROUP:'seo/update-seo-group',
  SEARCH_SEO_ITEMS: 'seo/search-seo-items',
  ADD_SEO_KEYWORD: 'seo/add-seo-keyword',
  GET_SEO_ITEM_DETAIL: 'seo/get-seo-item-detail',
  GET_SEO_TREND: 'seo/get-seo-trend',
  GET_SEO_KEYWORDS: 'seo/get-seo-keywords',
  GET_SEO_TRACK_KEYWORDS: 'seo/get-track-keywords'
}

export const getSeoItems = (
  params
) => {
  return _post(
    SEO_URL.GET_SEO_ITEMS,
    params
  )
}

export const setSeoItems = (
  params
) => {
  return _post(
    SEO_URL.SET_SEO_ITEMS,
    params
  )
}

export const deleteSeoItems = (
  params
) => {
  return _post(
    SEO_URL.DELETE_SEO_ITEMS,
    params
  )
}

export const deleteSeoKeyword = (
  params
) => {
  return _post(
    SEO_URL.DELETE_SEO_KEYWORDS,
    params
  )
}
export const updateSeoGroup = (
  params
) => {
  return _post(
    SEO_URL.UPDATE_SEO_GROUP,
    params
  )
}

export const searchSeoItems = (
  params
) => {
  return _post(
    SEO_URL.SEARCH_SEO_ITEMS,
    params
  )
}

export const addSeoKeyWord = (
  params
) => {
  return _post(
    SEO_URL.ADD_SEO_KEYWORD,
    params
  )
}

export const setSeoItemByUrl = (
  params
) => {
  return _post(
    SEO_URL.SET_SEO_ITEM_BY_URL,
    params
  )
}

export const getSeoItemDetail = (
  params
) => {
  return _post(
    SEO_URL.GET_SEO_ITEM_DETAIL,
    params
  )
}

export const getSeoTrend = (
  params
) => {
  return _post(
    SEO_URL.GET_SEO_TREND,
    params
  )
}

export const getSeoKeywords = (
  params
) => {
  return _post(
    SEO_URL.GET_SEO_KEYWORDS,
    params
  )
}

export const getSeoTrackKeywords = (
  params
) => {
  return _post(
    SEO_URL.GET_SEO_TRACK_KEYWORDS,
    params
  )
}
