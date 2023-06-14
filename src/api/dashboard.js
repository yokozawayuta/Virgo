import { _post } from 'boot/axios'

// import Validator from './validator'

export const DASHBOARDURL = {
  SETREPORT: '/dashboard/set-report',
  GETREPORTDATA: '/dashboard/get-report-data',
  DELETEREPORT: 'dashboard/del-report',
  GETREPORTCONFIG: '/dashboard/get-report-config'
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
