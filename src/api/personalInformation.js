import { _post } from 'boot/axios'

const PERSONALINFORMATION_URL = {
  GETINFORMATION: '/personal/information'
}
export function getInformation(params) {
  return _post(PERSONALINFORMATION_URL.GETINFORMATION, params)
}
