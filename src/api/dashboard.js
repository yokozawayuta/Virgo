import { _post } from 'boot/axios'

// import Validator from './validator'

export const DASHBOARDURL = {
  SETREPORT: '/dashboard/set-report',
  GETREPORTDATA: '/dashboard/get-report-data',
  DELETEREPORT: 'dashboard/del-report',
  GETREPORTCONFIG: '/dashboard/get-report-config',
  SETDASHBOARDLAYOUT: '/dashboard/set-dashboard-layout',
  LISTREPORT: '/dashboard/list-report',
  COPYREPORT: '/dashboard/copy-report',
  GETNOTICESHOPLIST: 'dashboard/get-notice-shop-list'
}

export function setReport(params) {
  return _post(DASHBOARDURL.SETREPORT, params)
}

export function getReportData(params) {
  return _post(DASHBOARDURL.GETREPORTDATA, params)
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
