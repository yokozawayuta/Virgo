import { _post } from '@/boot/axios'

const PERSONALINFORMATION_URL = {
  GETINFORMATION: '/personal/get-member-infos',
  MODEFIPWD: 'personal/modify-password'
}
export function getInformation(params) {
  return _post(PERSONALINFORMATION_URL.GETINFORMATION, params)
}
export function modifyPwd(params) {
  return _post(PERSONALINFORMATION_URL.MODEFIPWD, params)
}
