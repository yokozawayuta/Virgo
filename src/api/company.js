import { _post } from '@/boot/axios'

const COMPANY_URL = {
  GET_MY_SHOP: '/company/get-company-shop'
}

export function getMyShop(params) {
  return _post(COMPANY_URL.GET_MY_SHOP, params)
}
