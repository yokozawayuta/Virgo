import { _post } from 'boot/axios'
// import dayjs from 'dayjs'

// import { $t } from 'src/boot/i18n'
// import { messageBox } from 'src/util/messagebox'

// import Validator from './validator'
// import Validator from './validator'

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
  // const rules = [
  //   {
  //     key: 'report_title',
  //     rules: ['noEmpty'],
  //     params: ['report_title'],
  //     errorHandle: () => {
  //       messageBox($t('$dashboard_warning'))
  //     }
  //   }
  // ]
  // if (params.report_type === 2) {
  //   rules.push({
  //     key: 'sales_rise_start',
  //     rules: ['maxNumber'],
  //     errorHandle: 'errorMax'
  //   })
  //   rules.push({
  //     key: 'sales_rise_end',
  //     rules: ['maxNumber'],
  //     errorHandle: 'errorMax'
  //   })
  //   rules.push({
  //     key: 'platform_shop_codes',
  //     rules: ['endIsBiggerThanStart'],
  //     params: ['sales_rise_start', 'sales_rise_end'],
  //     errorHandle: () => {
  //       messageBox($t('$dashboard_warning1'))
  //     }
  //   })
  //   rules.push({
  //     key: 'cid_path',
  //     rules: ['noEmpty'],
  //     errorHandle: () => {
  //       messageBox($t('$dashboard_warning2'))
  //     }
  //   })
  // }
  // if (params.report_type === 3 && params.date_type === 'month') {
  //   rules.push({
  //     key: 'cid_path',
  //     rules: ['noEmpty'],
  //     errorHandle: () => {
  //       messageBox($t('$dashboard_warning3'))
  //     }
  //   })
  // }
  // if (params.report_type === 3 && params.date_type === 'day') {
  //   rules.push({
  //     key: 'platform_shop_codes',
  //     rules: ['noEmpty'],
  //     errorHandle: () => {
  //       messageBox($t('$dashboard_warning4'))
  //     }
  //   })
  //   if (params.date_range === 'fixed_date') {
  //     rules.push({
  //       key: 'fixed_date_start',
  //       rules: ['dayRangIn14Day'],
  //       params: ['fixed_date_start', 'fixed_date_end'],
  //       errorHandle: () => {
  //         messageBox($t('$dashboard_warning5'))
  //       }
  //     })
  //     rules.push({
  //       key: 'fixed_date_start',
  //       rules: ['timeEndIsBiggerThanStart'],
  //       params: ['fixed_date_start', 'fixed_date_end'],
  //       errorHandle: 'errorTime'
  //     })
  //   }
  // }
  // if (params.report_type === 1) {
  //   rules.push({
  //     key: 'platform_shop_code',
  //     rules: ['noEmpty'],
  //     errorHandle: () => {
  //       messageBox($t('$dashboard_warning2'))
  //     }
  //   })
  //   rules.push({
  //     key: 'cid_path',
  //     rules: ['noEmpty'],
  //     errorHandle: () => {
  //       messageBox($t('$dashboard_warning2'))
  //     }
  //   })

  //   if (params.date_range !== 'fixed_date') {
  //     delete params.fixed_date_start
  //     delete params.fixed_date_end
  //   } else {
  //     rules.push({
  //       key: 'fixed_date_start',
  //       rules: ['endIsBiggerThanStart'],
  //       params: ['fixed_date_start', 'fixed_date_end'],
  //       errorHandle: () => {
  //         messageBox($t('$dashboard_warning6'))
  //       }
  //     })

  //     rules.push({
  //       key: 'fixed_date_start',
  //       rules: [
  //         (start, end) => {
  //           function getYearWeek(dateString) {
  //             const da = dateString // 日期格式2015-12-30
  //             // 当前日期
  //             const date1 = new Date(
  //               da.substring(0, 4),
  //               parseInt(da.substring(5, 7)) - 1,
  //               da.substring(8, 10)
  //             )
  //             // 1月1号
  //             const date2 = new Date(da.substring(0, 4), 0, 1)
  //             // 获取1月1号星期（以周一为第一天，0周一~6周日）
  //             let dateWeekNum = date2.getDay() - 1
  //             if (dateWeekNum < 0) {
  //               dateWeekNum = 6
  //             }
  //             if (dateWeekNum < 4) {
  //               // 前移日期
  //               date2.setDate(date2.getDate() - dateWeekNum)
  //             } else {
  //               // 后移日期
  //               date2.setDate(date2.getDate() + 7 - dateWeekNum)
  //             }
  //             const d = Math.round(
  //               (date1.valueOf() - date2.valueOf()) / 86400000
  //             )
  //             if (d < 0) {
  //               const date3 = date1.getFullYear() - 1 + '-12-31'
  //               return getYearWeek(date3)
  //             } else {
  //               // 得到年数周数
  //               const year = date1.getFullYear()
  //               const week = Math.ceil((d + 1) / 7)
  //               return { year, week }
  //             }
  //           }
  //           const now = new Date()
  //           let { week, year } = getYearWeek(dayjs(now).format('YYYY-MM-DD'))
  //           if (week * 1 < 10) {
  //             week = '0' + week * 1
  //           }
  //           const date = year + '' + week

  //           if (start > date || end > date) {
  //             return false
  //           } else {
  //             return true
  //           }
  //         }
  //       ],
  //       params: ['fixed_date_start', 'fixed_date_end'],
  //       errorHandle: () => {
  //         messageBox($t('$dashboard_warning7'))
  //       }
  //     })
  //   }
  // }

  // if (params.report_type === 5 || params.report_type === 6) {
  //   if (params.last_7_sales_start * 1) {
  //     params.last_7_sales_start = params.last_7_sales_start * 1000 - 500
  //   }
  //   if (!['', null, undefined].includes(params.last_7_sales_end)) {
  //     params.last_7_sales_end = params.last_7_sales_end * 1000 + 499
  //   }

  //   if (params.report_type === 5) {
  //     rules.push({
  //       key: 'rate',
  //       rules: ['rateMaxNumber'],
  //       errorHandle: () => {
  //         messageBox($t('$dashboard_warning8'))
  //       }
  //     })

  //     rules.push({
  //       key: 'rate',
  //       rules: ['maxNumber'],
  //       errorHandle: 'errorMax'
  //     })
  //   } else {
  //     delete params.rate
  //   }

  //   rules.push({
  //     key: 'cid_path',
  //     rules: ['noEmpty'],
  //     errorHandle: () => {
  //       messageBox($t('$dashboard_warning2'))
  //     }
  //   })

  //   rules.push({
  //     key: 'last_7_sales_start',
  //     rules: ['maxNumber'],
  //     errorHandle: 'errorMax'
  //   })
  //   rules.push({
  //     key: 'last_7_sales_end',
  //     rules: ['maxNumber'],
  //     errorHandle: 'errorMax'
  //   })
  //   rules.push({
  //     key: '',
  //     rules: ['endIsBiggerThanStart'],
  //     params: ['last_7_sales_start', 'last_7_sales_end'],
  //     errorHandle: 'errorParams'
  //   })

  //   rules.push({
  //     key: 'price_start',
  //     rules: ['maxNumber'],
  //     errorHandle: 'errorMax'
  //   })
  //   rules.push({
  //     key: 'price_end',
  //     rules: ['maxNumber'],
  //     errorHandle: 'errorMax'
  //   })
  //   rules.push({
  //     key: '',
  //     rules: ['endIsBiggerThanStart'],
  //     params: ['price_start', 'price_end'],
  //     errorHandle: 'errorParams'
  //   })
  // }

  // if (params.report_type === 4) {
  //   if (params.sales_start * 1) {
  //     params.sales_start = params.sales_start * 1000 - 500
  //   }
  //   rules.push({
  //     key: 'sales_start',
  //     rules: ['maxNumber'],
  //     errorHandle: 'errorMax'
  //   })
  //   rules.push({
  //     key: 'cid_path',
  //     rules: ['noEmpty'],
  //     errorHandle: () => {
  //       messageBox($t('$dashboard_warning2'))
  //     }
  //   })
  // }

  // const validator = new Validator(rules, params)
  // const result = validator.validate()
  // if (!result) {
  //   return Promise.reject() // need catch the error   like api().then().catch(()=>{ //do nothing //})
  // }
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
  // const rules = [
  //   {
  //     key: 'report_title',
  //     rules: ['noEmpty'],
  //     params: ['report_title'],
  //     errorHandle: () => {
  //       messageBox($t('$dashboard_warning'))
  //     }
  //   }
  // ]
  // const validator = new Validator(rules, params)
  // const result = validator.validate()
  // if (!result) {
  //   return Promise.reject() // need catch the error   like api().then().catch(()=>{ //do nothing //})
  // }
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
  // const rules = [
  //   {
  //     key: 'date_start',
  //     rules: ['dateIsSameOrBefore'],
  //     params: ['date_start', 'date_end'],
  //     errorHandle: 'errorParams'
  //   }
  // ]

  // const validator = new Validator(rules, params)
  // const result = validator.validate()
  // if (!result) {
  //   return Promise.reject() // need catch the error   like api().then().catch(()=>{ //do nothing //})
  // }
  return _post(DASHBOARDURL.GETCOMPETITIONMONTHDATA, params)
}
export function getShopCrossCategory(params) {
  // const rules = [
  //   {
  //     key: 'date_start',
  //     rules: ['dateIsSameOrBefore'],
  //     params: ['date_start', 'date_end'],
  //     errorHandle: 'errorParams'
  //   }
  // ]

  // const validator = new Validator(rules, params)
  // const result = validator.validate()
  // if (!result) {
  //   return Promise.reject() // need catch the error   like api().then().catch(()=>{ //do nothing //})
  // }
  return _post(DASHBOARDURL.GETSHOPCROSSCATEGORY, params)
}

export function updateReportTitle(params) {
  // const rules = [
  //   {
  //     key: 'report_title',
  //     rules: ['noEmpty'],
  //     params: ['report_title'],
  //     errorHandle: () => {
  //       messageBox($t('$dashboard_warning'))
  //     }
  //   }
  // ]
  // const validator = new Validator(rules, params)
  // const result = validator.validate()
  // if (!result) {
  //   return Promise.reject() // need catch the error   like api().then().catch(()=>{ //do nothing //})
  // }
  return _post(DASHBOARDURL.UPDATEREPORTTITLE, params)
}
