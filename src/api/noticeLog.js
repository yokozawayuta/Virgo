import { _post } from '@/boot/axios'

const NOTICELOG_URL = {
  GETLOG: '/notification/get-log'
}

export function getLog(params) {
  return _post(NOTICELOG_URL.GETLOG, params)
}
