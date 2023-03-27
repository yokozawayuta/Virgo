import { _post } from 'boot/axios'
const CATEGORYPRICE_URL = {
  GETDEFAULTMAXPRICE: '/stat/get-default-max-price',
  GETPRICEDIFFERDATA: '/stat/get-price-differ-data'
}

export function getDefaultMaxPrice(params) {
  return _post(CATEGORYPRICE_URL.GETDEFAULTMAXPRICE, params)
}
export function getPriceDifferData(params) {
  return _post(CATEGORYPRICE_URL.GETPRICEDIFFERDATA, params)
}
