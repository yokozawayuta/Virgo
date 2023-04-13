import { _post } from 'boot/axios'

const PERSONALINFORMATION_URL = {
  GETINFORMATION: '/personal/information',
  GETORDERLIST: '/personal/orderlist',
  GETREQUESTLIST: '/personal/requestlist',
  GETLETTER: '/personal/letter'
}
export function getInformation(params) {
  return _post(PERSONALINFORMATION_URL.GETINFORMATION, params)
}
export function getOrderlist(params) {
  return _post(PERSONALINFORMATION_URL.GETORDERLIST, params)
}
export function getRequestlist(params) {
  return _post(PERSONALINFORMATION_URL.GETREQUESTLIST, params)
}
export function getLetter(params) {
  return _post(PERSONALINFORMATION_URL.GETLETTER, params)
}
