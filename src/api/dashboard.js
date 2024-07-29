import { RequestLimit } from './queueRequest'

import { _post } from '@/boot/axios'

export const DASHBOARDURL = {
  SETREPORT: '/dashboard/set-report',
  GETREPORTDATA: '/dashboard/get-report-data',
  DELETEREPORT: 'dashboard/del-report',
  GETREPORTCONFIG: '/dashboard/get-report-config',
  SETDASHBOARDLAYOUT: '/dashboard/set-dashboard-layout',
  LISTREPORT: '/dashboard/list-report',
  COPYREPORT: '/dashboard/copy-report',
  GETNOTICESHOPLIST: '/dashboard/get-notice-shop-list',
  GETDASHBOARDTRACKDATA: '/dashboard/get-dashboard-track-data',
  UPDATEREPORTTITLE: '/dashboard/update-title',
  GETSHOPRISEDETAIL: '/dashboard/get-shop-rise-detail',
  GETCOMPETITIONMONTHDATA: '/dashboard/get-competition-month-data',
  GETSHOPSTRATEGYDATA: '/dashboard/get-shop-strategy-data',
  GETSHOPCROSSCATEGORY: '/dashboard/get-shop-cross-category'
}

export function setReport(params) {
  return _post(DASHBOARDURL.SETREPORT, params)
}

const RequestLimitInstance = new RequestLimit(5)
export function getReportData(params) {
  return RequestLimitInstance.request(() =>
    _post(DASHBOARDURL.GETREPORTDATA, params)
  )
}

export function deleteReport(params) {
  return _post(DASHBOARDURL.DELETEREPORT, params)
}

export function getReportConfig(params) {
  return _post(DASHBOARDURL.GETREPORTCONFIG, params)
}

export function setDashboardLayout(params) {
  return _post(DASHBOARDURL.SETDASHBOARDLAYOUT, params)
}

export function listReport(params) {
  return _post(DASHBOARDURL.LISTREPORT, params)
}

export function copyReport(params) {
  return _post(DASHBOARDURL.COPYREPORT, params)
}

export function getNoticeShopList(params) {
  return _post(DASHBOARDURL.GETNOTICESHOPLIST, params)
}
export function getDashboardTrackData(params) {
  return _post(DASHBOARDURL.GETDASHBOARDTRACKDATA, params)
}
export function getShopRiseDetail(params) {
  return _post(DASHBOARDURL.GETSHOPRISEDETAIL, params)
}
export function getShopStrategyData(params) {
  return _post(DASHBOARDURL.GETSHOPSTRATEGYDATA, params)
}
export function getCompetitionMonthData(params) {
  return _post(DASHBOARDURL.GETCOMPETITIONMONTHDATA, params)
}
export function getShopCrossCategory(params) {
  return _post(DASHBOARDURL.GETSHOPCROSSCATEGORY, params)
}

export function updateReportTitle(params) {
  return _post(DASHBOARDURL.UPDATEREPORTTITLE, params)
}
