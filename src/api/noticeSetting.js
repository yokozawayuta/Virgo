import { _post } from '@/boot/axios'

const NOTICESETTING_URL = {
  GETCHANNEL: '/notification/get-channel',
  SETCHANNEL: '/notification/set-channel',
  GETLOG: '/notification/get-log'
}
export function getChannel(params) {
  return _post(NOTICESETTING_URL.GETCHANNEL, params)
}

export function setChannel(params) {
  return _post(NOTICESETTING_URL.SETCHANNEL, params)
}

export function getLog(params) {
  return _post(NOTICESETTING_URL.GETLOG, params)
}
