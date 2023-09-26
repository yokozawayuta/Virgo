import { _post } from 'boot/axios'

export const COLLECTURL = {
  COLLECT: '/collect'
}

export function collect(params) {
  return _post(COLLECTURL.COLLECT, params)
}
