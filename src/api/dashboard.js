import { _post } from 'boot/axios'
import dayjs from 'dayjs'
import { ElMessage } from 'element-plus'

import { messageBox } from 'src/util/messagebox'

import Validator from './validator'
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
  const rules = [
    {
      key: 'report_title',
      rules: ['noEmpty'],
      params: ['report_title'],
      errorHandle: () => {
        ElMessage({
          message: `レポート名を入力してください`,
          type: 'error',
          dangerouslyUseHTMLString: true
        })
      }
    }
  ]
  if (params.report_type === 2) {
    rules.push({
      key: 'sales_rise_start',
      rules: ['maxNumber'],
      errorHandle: 'errorMax'
    })
    rules.push({
      key: 'sales_rise_end',
      rules: ['maxNumber'],
      errorHandle: 'errorMax'
    })
    rules.push({
      key: 'platform_shop_codes',
      rules: ['endIsBiggerThanStart'],
      params: ['sales_rise_start', 'sales_rise_end'],
      errorHandle: () => {
        ElMessage({
          message: `金額が不正です。`,
          type: 'error',
          dangerouslyUseHTMLString: true
        })
      }
    })
    rules.push({
      key: 'cid_path',
      rules: ['noEmpty'],
      errorHandle: () => {
        ElMessage({
          message: `変更できませんでした。<br/>
          カテゴリー・データ期間・店舗情報などのパラメータを確認して再度作成してください！`,
          type: 'error',
          dangerouslyUseHTMLString: true
        })
      }
    })
  }
  if (params.report_type === 3 && params.date_type === 'month') {
    rules.push({
      key: 'cid_path',
      rules: ['noEmpty'],
      errorHandle: () => {
        ElMessage({
          message: `ジャンルを選択してください`,
          type: 'error',
          dangerouslyUseHTMLString: true
        })
      }
    })
  }
  if (params.report_type === 3 && params.date_type === 'day') {
    rules.push({
      key: 'platform_shop_codes',
      rules: ['noEmpty'],
      errorHandle: () => {
        ElMessage({
          message: `比較するショップを選択してください。`,
          type: 'error',
          dangerouslyUseHTMLString: true
        })
      }
    })
    if (params.date_range === 'fixed_date') {
      rules.push({
        key: 'fixed_date_start',
        rules: [
          (start, end) => {
            if (end && start) {
              if (
                new Date(end).getTime() - new Date(start).getTime() >
                13 * 24 * 3600 * 1000
              ) {
                return false
              } else {
                return true
              }
            } else {
              return false
            }
          }
        ],
        params: ['fixed_date_start', 'fixed_date_end'],
        errorHandle: () => {
          ElMessage({
            message: `14週間以上の選択はできません`,
            type: 'error',
            dangerouslyUseHTMLString: true
          })
        }
      })
      rules.push({
        key: 'fixed_date_start',
        rules: [
          (start, end) => {
            if (end && start) {
              if (new Date(end).getTime() < new Date(start).getTime()) {
                return false
              } else {
                return true
              }
            } else {
              return false
            }
          }
        ],
        params: ['fixed_date_start', 'fixed_date_end'],
        errorHandle: () => {
          ElMessage({
            message: `選択日に誤りがあります。`,
            type: 'error',
            dangerouslyUseHTMLString: true
          })
        }
      })
    }
  }
  if (params.report_type === 1) {
    rules.push({
      key: 'platform_shop_code',
      rules: ['noEmpty'],
      errorHandle: () => {
        ElMessage({
          message: `変更できませんでした。<br/>
          カテゴリー・データ期間・店舗情報などのパラメータを確認して再度作成してください！`,
          type: 'error',
          dangerouslyUseHTMLString: true
        })
      }
    })
    rules.push({
      key: 'cid_path',
      rules: ['noEmpty'],
      errorHandle: () => {
        ElMessage({
          message: `変更できませんでした。<br/>
          カテゴリー・データ期間・店舗情報などのパラメータを確認して再度作成してください！`,
          type: 'error',
          dangerouslyUseHTMLString: true
        })
      }
    })

    if (params.date_range !== 'fixed_date') {
      delete params.fixed_date_start
      delete params.fixed_date_end
    } else {
      rules.push({
        key: 'fixed_date_start',
        rules: ['endIsBiggerThanStart'],
        params: ['fixed_date_start', 'fixed_date_end'],
        errorHandle: () => {
          ElMessage({
            message: `選択日に誤りがあります。`,
            type: 'error',
            dangerouslyUseHTMLString: true
          })
        }
      })

      rules.push({
        key: 'fixed_date_start',
        rules: [
          (start, end) => {
            if (end * 1 && start * 1) {
              if (end - start > 13) {
                return false
              } else {
                return true
              }
            } else {
              return false
            }
          }
        ],
        params: ['fixed_date_start', 'fixed_date_end'],
        errorHandle: () => {
          ElMessage({
            message: `14週間以上の選択はできません`,
            type: 'error',
            dangerouslyUseHTMLString: true
          })
        }
      })

      rules.push({
        key: 'fixed_date_start',
        rules: [
          (start, end) => {
            function getYearWeek(dateString) {
              const da = dateString // 日期格式2015-12-30
              // 当前日期
              const date1 = new Date(
                da.substring(0, 4),
                parseInt(da.substring(5, 7)) - 1,
                da.substring(8, 10)
              )
              // 1月1号
              const date2 = new Date(da.substring(0, 4), 0, 1)
              // 获取1月1号星期（以周一为第一天，0周一~6周日）
              let dateWeekNum = date2.getDay() - 1
              if (dateWeekNum < 0) {
                dateWeekNum = 6
              }
              if (dateWeekNum < 4) {
                // 前移日期
                date2.setDate(date2.getDate() - dateWeekNum)
              } else {
                // 后移日期
                date2.setDate(date2.getDate() + 7 - dateWeekNum)
              }
              const d = Math.round(
                (date1.valueOf() - date2.valueOf()) / 86400000
              )
              if (d < 0) {
                const date3 = date1.getFullYear() - 1 + '-12-31'
                return getYearWeek(date3)
              } else {
                // 得到年数周数
                const year = date1.getFullYear()
                const week = Math.ceil((d + 1) / 7)
                return { year, week }
              }
            }
            const now = new Date()
            let { week, year } = getYearWeek(dayjs(now).format('YYYY-MM-DD'))
            if (week * 1 < 10) {
              week = '0' + week * 1
            }
            const date = year + '' + week

            if (start > date || end > date) {
              return false
            } else {
              return true
            }
          }
        ],
        params: ['fixed_date_start', 'fixed_date_end'],
        errorHandle: () => {
          ElMessage({
            message: `未来日の選択はできません`,
            type: 'error',
            dangerouslyUseHTMLString: true
          })
        }
      })
    }
  }

  if (params.report_type === 5 || params.report_type === 6) {
    if (params.last_7_sales_start * 1) {
      params.last_7_sales_start = params.last_7_sales_start * 1000 - 500
    }
    if (!['', null, undefined].includes(params.last_7_sales_end)) {
      params.last_7_sales_end = params.last_7_sales_end * 1000 + 499
    }

    if (params.report_type === 5) {
      rules.push({
        key: 'rate',
        rules: [
          (rate) => {
            if (rate * 1 <= 100) {
              return false
            } else {
              return true
            }
          }
        ],

        errorHandle: () => {
          messageBox(
            '販売量倍率(%) は100％より大きい値で設定する必要があります。'
          )
        }
      })

      rules.push({
        key: 'rate',
        rules: ['maxNumber'],
        errorHandle: 'errorMax'
      })
    } else {
      delete params.rate
    }

    rules.push({
      key: 'cid_path',
      rules: ['noEmpty'],
      errorHandle: () => {
        ElMessage({
          message: `変更できませんでした。<br/>
          カテゴリー・データ期間・店舗情報などのパラメータを確認して再度作成してください！`,
          type: 'error',
          dangerouslyUseHTMLString: true
        })
      }
    })

    rules.push({
      key: 'last_7_sales_start',
      rules: ['maxNumber'],
      errorHandle: 'errorMax'
    })
    rules.push({
      key: 'last_7_sales_end',
      rules: ['maxNumber'],
      errorHandle: 'errorMax'
    })
    rules.push({
      key: '',
      rules: ['endIsBiggerThanStart'],
      params: ['last_7_sales_start', 'last_7_sales_end'],
      errorHandle: 'errorParams'
    })

    rules.push({
      key: 'price_start',
      rules: ['maxNumber'],
      errorHandle: 'errorMax'
    })
    rules.push({
      key: 'price_end',
      rules: ['maxNumber'],
      errorHandle: 'errorMax'
    })
    rules.push({
      key: '',
      rules: ['endIsBiggerThanStart'],
      params: ['price_start', 'price_end'],
      errorHandle: 'errorParams'
    })
  }

  if (params.report_type === 4) {
    if (params.sales_start * 1) {
      params.sales_start = params.sales_start * 1000 - 500
    }
    rules.push({
      key: 'sales_start',
      rules: ['maxNumber'],
      errorHandle: 'errorMax'
    })
    rules.push({
      key: 'cid_path',
      rules: ['noEmpty'],
      errorHandle: () => {
        ElMessage({
          message: `変更できませんでした。<br/>
          カテゴリー・データ期間・店舗情報などのパラメータを確認して再度作成してください！`,
          type: 'error',
          dangerouslyUseHTMLString: true
        })
      }
    })
  }

  const validator = new Validator(rules, params)
  const result = validator.validate()
  if (!result) {
    return Promise.reject() // need catch the error   like api().then().catch(()=>{ //do nothing //})
  }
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
  const rules = [
    {
      key: 'report_title',
      rules: ['noEmpty'],
      params: ['report_title'],
      errorHandle: () => {
        ElMessage({
          message: `レポート名を入力してください`,
          type: 'error',
          dangerouslyUseHTMLString: true
        })
      }
    }
  ]
  const validator = new Validator(rules, params)
  const result = validator.validate()
  if (!result) {
    return Promise.reject() // need catch the error   like api().then().catch(()=>{ //do nothing //})
  }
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
  const rules = [
    {
      key: 'date_start',
      rules: ['dateIsSameOrBefore'],
      params: ['date_start', 'date_end'],
      errorHandle: 'errorParams'
    }
  ]

  const validator = new Validator(rules, params)
  const result = validator.validate()
  if (!result) {
    return Promise.reject() // need catch the error   like api().then().catch(()=>{ //do nothing //})
  }
  return _post(DASHBOARDURL.GETCOMPETITIONMONTHDATA, params)
}
export function getShopCrossCategory(params) {
  const rules = [
    {
      key: 'date_start',
      rules: ['dateIsSameOrBefore'],
      params: ['date_start', 'date_end'],
      errorHandle: 'errorParams'
    }
  ]

  const validator = new Validator(rules, params)
  const result = validator.validate()
  if (!result) {
    return Promise.reject() // need catch the error   like api().then().catch(()=>{ //do nothing //})
  }
  return _post(DASHBOARDURL.GETSHOPCROSSCATEGORY, params)
}

export function updateReportTitle(params) {
  const rules = [
    {
      key: 'report_title',
      rules: ['noEmpty'],
      params: ['report_title'],
      errorHandle: () => {
        ElMessage({
          message: `レポート名を入力してください`,
          type: 'error',
          dangerouslyUseHTMLString: true
        })
      }
    }
  ]
  const validator = new Validator(rules, params)
  const result = validator.validate()
  if (!result) {
    return Promise.reject() // need catch the error   like api().then().catch(()=>{ //do nothing //})
  }
  return _post(DASHBOARDURL.UPDATEREPORTTITLE, params)
}
