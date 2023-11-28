import { _post } from 'boot/axios'

export const STATALL_URL = {
  GETJANDATA: '/statall/get-jan-data'
}
export function getJanData(params) {
  return _post(STATALL_URL.GETJANDATA, params)
}
