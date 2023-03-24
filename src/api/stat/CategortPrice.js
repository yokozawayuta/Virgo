import { _post } from 'boot/axios'
const CATEGORYPRICE_URL = {
  GETDEFAULTMAXPRICE: '/stat-pro/get-default-max-price'
}

export function getDefaultMaxPrice(params) {
  return _post(CATEGORYPRICE_URL.GETDEFAULTMAXPRICE, params)
}
