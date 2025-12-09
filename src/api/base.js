import { _post } from '@/boot/axios'

export const BASE_URL = {
  GETALLAUTH: '/auth/get-all-auths',
  NOTICE: 'site/get-notice',
  GETNOTICELIST: 'site/get-notice-list',
  AGREE_RULE: '/site/agree-rule',
  LOGOUT: '/session/logout',
  PDF_DOWNLOAD_TRACKING: '/tracking/pdf-download',
  GET_ACTIVE_BANNER: '/admin-banner/get-active-banner'
}

export function getAllAuth(params) {
  return _post(BASE_URL.GETALLAUTH, params)
}

export function getNotices(params) {
  return _post(BASE_URL.NOTICE, params)
}

export function getNoticeList(params) {
  return _post(BASE_URL.GETNOTICELIST, params)
}

export function agreeRule() {
  return _post(BASE_URL.AGREE_RULE)
}

export function logout() {
  return _post(BASE_URL.LOGOUT)
}

export function trackPdfDownload(params) {
  return _post(BASE_URL.PDF_DOWNLOAD_TRACKING, params)
}

export function getActiveBanner() {
  return _post(BASE_URL.GET_ACTIVE_BANNER)
}
