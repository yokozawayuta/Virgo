import { _post } from 'boot/axios'

const RANK_URL = {
  GETINDEXDATA: '/rank/get-index-data'
}
export function getIndexData(params) {
  return _post(RANK_URL.GETINDEXDATA, params)
}
