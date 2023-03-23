import { _post } from 'boot/axios'

const SHOPINDEX_URL = {
  NOTICELIST: '/shop/notice-list',
  ADDNOTICESHOP: '/shop/addNoticeShopByUrl'
}
export function noticeList(params) {
  return _post(SHOPINDEX_URL.NOTICELIST, params)
}
export function addNoticeShop(params) {
  return _post(SHOPINDEX_URL.ADDNOTICESHOP, params, { baseUrl: '' })
}

export function dlDataByHref(params) {
  let query = ''
  Object.keys(params).forEach((key) => {
    query += 'data[' + key + ']=' + params[key] + '&'
  })
  window.open(`${process.env.BASEURL}${SHOPINDEX_URL.NOTICELIST}?${query}`)
}
