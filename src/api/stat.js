import { _post } from 'boot/axios'
import { ElMessage } from 'element-plus'
import { cloneDeep } from 'lodash'

import { maxNumber } from 'src/util'
import { isDateIntervalExceedsOneYear } from 'src/util/date'
import { NDownLoad } from 'src/util/download'
import { close, open } from 'src/util/loading'
export const STAT_URL = {
  SEARCHSHOP: '/stat/search-shop',
  SEARCHMAKER: '/stat/search-maker',
  SEARCHBRAND: '/stat/search-brands',
  GETTAGS: '/stat/get-tags',
  GETTRENDDATA: '/stat/get-trend-data',
  GETDATERANGE: '/stat/get-date-range',
  GETSCALEDATA: '/stat/get-scale-data',
  GETDEFAULTMAXPRICE: '/stat/get-default-max-price',
  GETPRICEDIFFERDATA: '/stat/get-price-differ-data',
  SAVEECREPORTITEM: '/stat/save-ec-report-item',
  GETJANINFO: '/stat/get-jan-info'
}

export function searchShop(params) {
  return _post(STAT_URL.SEARCHSHOP, params)
}

export function searchMaker(params) {
  return _post(STAT_URL.SEARCHMAKER, params)
}

export function searchBrand(params) {
  return _post(STAT_URL.SEARCHBRAND, params)
}

export function getTags(params) {
  return _post(STAT_URL.GETTAGS, params)
}

export function getTrendData(params) {
  const copyparams = _handleParams(params)
  open()
  if (
    ['item', 'jan', 'asin'].includes(params.segment_type) &&
    !params.cid_path &&
    !(
      params.maker_title ||
      params.unique_shop_code ||
      params.item_keyword ||
      params.shop_title
    )
  ) {
    ElMessage.warning('ジャンルを選択してください。')
    close()
    return Promise.reject('')
  }

  if (params.show_type === 's_item_count') {
    if ((params.cid_path + '').split('@').length <= 3) {
      ElMessage({
        message: `
        商品点数の選択は、期間は1年間以内及び第二階層（LV2ジャンル）以下にしてください。
        `,
        dangerouslyUseHTMLString: true,
        type: 'warning'
      })
      close()
      return Promise.reject('')
    }
    if (isDateIntervalExceedsOneYear(params.date_start, params.date_end)) {
      ElMessage({
        message: `
        商品点数の選択は、期間は1年間以内及び第二階層（LV2ジャンル）以下にしてください。
        `,
        dangerouslyUseHTMLString: true,
        type: 'warning'
      })
      close()
      return Promise.reject('')
    }
  }

  return new Promise((resolve, reject) => {
    let timeout = 0
    const func = () => {
      _post(STAT_URL.GETTRENDDATA, copyparams)
        .then((res) => {
          if (res.data.code === 20000) {
            res.data.data.list.forEach((item) => {
              if (item.info.is_own_category * 1 && item.info.cid_path) {
                item.info.cid_path += 'self@'
              }
            })
            resolve(res)
          } else if (res.data.code === 20001) {
            if (timeout >= 20) {
              ElMessage.warning(
                'リクエストがタイムアウトしました。後でもう一度お試しください。!'
              )
              close()
              reject('')
            } else {
              open()
              setTimeout(() => {
                // 在2秒后执行

                timeout++
                func()
              }, 3000)
            }
          } else {
            resolve(res)
          }
        })
        .catch((res) => {
          reject(res)
        })
        .finally(() => {
          close()
        })
    }
    func()
  })
}

export function dlGetTrendData(params, type) {
  const copyparams = _handleParams(params)
  open()
  if (params.show_type === 's_item_count') {
    if ((params.cid_path + '').split('@').length <= 3) {
      ElMessage({
        message: `
        商品点数の選択は、期間は1年間以内及び第二階層（LV2ジャンル）以下にしてください。
        `,
        dangerouslyUseHTMLString: true,
        type: 'warning'
      })
      close()
      return
    }
    if (isDateIntervalExceedsOneYear(params.date_start, params.date_end)) {
      ElMessage({
        message: `
        商品点数の選択は、期間は1年間以内及び第二階層（LV2ジャンル）以下にしてください。
        `,
        dangerouslyUseHTMLString: true,
        type: 'warning'
      })
      close()
      return
    }
  }
  let timeout = 0
  const func = async () => {
    try {
      const result = await NDownLoad(copyparams, STAT_URL.GETTRENDDATA, type)
      if (result === 20001) {
        if (timeout >= 20) {
          ElMessage.warning(
            'リクエストがタイムアウトしました。後でもう一度お試しください。!'
          )
          close()
        } else {
          setTimeout(() => {
            // 在2秒后执行
            timeout++
            func()
          }, 3000)
        }
      } else {
        close()
      }
    } catch (error) {
      close()
    }
  }
  func()
}

export function getDateRange(params) {
  return _post(STAT_URL.GETDATERANGE, params)
}

export function getScaleData(params) {
  const copyparams = _handleParams(params)
  open()
  if (
    ['item'].includes(params.segment_type) &&
    !params.cid_path &&
    !(
      params.maker_title ||
      params.unique_shop_code ||
      params.item_keyword ||
      params.shop_title
    )
  ) {
    ElMessage.warning('ジャンルを選択してください。')
    close()
    return Promise.reject('')
  }

  if (params.show_type === 's_item_count') {
    if ((params.cid_path + '').split('@').length <= 3) {
      ElMessage({
        message: `
        商品点数の選択は、期間は1年間以内及び第二階層（LV2ジャンル）以下にしてください。
        `,
        dangerouslyUseHTMLString: true,
        type: 'warning'
      })
      close()
      return Promise.reject('')
    }
    if (isDateIntervalExceedsOneYear(params.date_start, params.date_end)) {
      ElMessage({
        message: `
        商品点数の選択は、期間は1年間以内及び第二階層（LV2ジャンル）以下にしてください。
        `,
        dangerouslyUseHTMLString: true,
        type: 'warning'
      })
      close()
      return Promise.reject('')
    }
  }

  if (
    (params.price_start && !maxNumber(params.price_start)) ||
    (params.price_end && !maxNumber(params.price_end))
  ) {
    ElMessage.warning('価格が最大値を超えています')
    close()
    return Promise.reject('')
  }
  return new Promise((resolve, reject) => {
    let timeout = 0
    const func = () => {
      _post(STAT_URL.GETSCALEDATA, copyparams)
        .then((res) => {
          if (res.data.code === 20000) {
            res.data.data.list.forEach((item) => {
              if (item.info.is_own_category * 1 && item.info.cid_path) {
                item.info.cid_path += 'self@'
              }
            })
            resolve(res)
          } else if (res.data.code === 20001) {
            if (timeout >= 20) {
              ElMessage.warning(
                'リクエストがタイムアウトしました。後でもう一度お試しください。!'
              )
              close()
              reject('')
            } else {
              open()
              setTimeout(() => {
                // 在2秒后执行

                timeout++
                func()
              }, 3000)
            }
          } else {
            resolve(res)
          }
        })
        .catch((res) => {
          reject(res)
        })
        .finally(() => {
          close()
        })
    }
    func()
  })
}

export function dlGetScaleData(params, type) {
  const copyparams = _handleParams(params)
  open()
  if (params.show_type === 's_item_count') {
    if ((params.cid_path + '').split('@').length <= 3) {
      ElMessage({
        message: `
        商品点数の選択は、期間は1年間以内及び第二階層（LV2ジャンル）以下にしてください。
        `,
        dangerouslyUseHTMLString: true,
        type: 'warning'
      })
      close()
      return
    }
    if (isDateIntervalExceedsOneYear(params.date_start, params.date_end)) {
      ElMessage({
        message: `
        商品点数の選択は、期間は1年間以内及び第二階層（LV2ジャンル）以下にしてください。
        `,
        dangerouslyUseHTMLString: true,
        type: 'warning'
      })
      close()
      return
    }
  }
  let timeout = 0
  const func = async () => {
    try {
      const result = await NDownLoad(copyparams, STAT_URL.GETSCALEDATA, type)
      if (result === 20001) {
        if (timeout >= 20) {
          ElMessage.warning(
            'リクエストがタイムアウトしました。後でもう一度お試しください。!'
          )
          close()
        } else {
          setTimeout(() => {
            // 在2秒后执行

            timeout++
            func()
          }, 3000)
        }
      } else {
        close()
      }
    } catch (error) {
      close()
    }
  }
  func()
}

export function getDefaultMaxPrice(params) {
  const copyparams = _handleParams(params)
  if (params.show_type === 's_item_count') {
    if ((params.cid_path + '').split('@').length <= 3) {
      ElMessage({
        message: `
        商品点数の選択は、期間は1年間以内及び第二階層（LV2ジャンル）以下にしてください。
        `,
        dangerouslyUseHTMLString: true,
        type: 'warning'
      })

      return Promise.reject('')
    }
    if (isDateIntervalExceedsOneYear(params.date_start, params.date_end)) {
      ElMessage({
        message: `
        商品点数の選択は、期間は1年間以内及び第二階層（LV2ジャンル）以下にしてください。
        `,
        dangerouslyUseHTMLString: true,
        type: 'warning'
      })

      return Promise.reject('')
    }
  }
  return _post(STAT_URL.GETDEFAULTMAXPRICE, copyparams)
}

export function getPriceDifferData(params) {
  const copyparams = _handleParams(params)
  open()
  if (params.show_type === 's_item_count') {
    if ((params.cid_path + '').split('@').length <= 3) {
      ElMessage({
        message: `
        商品点数の選択は、期間は1年間以内及び第二階層（LV2ジャンル）以下にしてください。
        `,
        dangerouslyUseHTMLString: true,
        type: 'warning'
      })
      close()
      return Promise.reject('')
    }
    if (isDateIntervalExceedsOneYear(params.date_start, params.date_end)) {
      ElMessage({
        message: `
        商品点数の選択は、期間は1年間以内及び第二階層（LV2ジャンル）以下にしてください。
        `,
        dangerouslyUseHTMLString: true,
        type: 'warning'
      })
      close()
      return Promise.reject('')
    }
  }
  return new Promise((resolve, reject) => {
    let timeout = 0
    const func = () => {
      _post(STAT_URL.GETPRICEDIFFERDATA, copyparams)
        .then((res) => {
          if (res.data.code === 20000) {
            resolve(res)
          } else if (res.data.code === 20001) {
            if (timeout >= 20) {
              ElMessage.warning(
                'リクエストがタイムアウトしました。後でもう一度お試しください。!'
              )
              close()
              reject('')
            } else {
              open()
              setTimeout(() => {
                // 在2秒后执行

                timeout++
                func()
              }, 3000)
            }
          } else {
            resolve(res)
          }
        })
        .catch((res) => {
          reject(res)
        })
        .finally(() => {
          close()
        })
    }
    func()
  })
}

export function dlGetPriceDifferData(params, type) {
  const copyparams = _handleParams(params)
  open()
  if (params.show_type === 's_item_count') {
    if ((params.cid_path + '').split('@').length <= 3) {
      ElMessage({
        message: `
        商品点数の選択は、期間は1年間以内及び第二階層（LV2ジャンル）以下にしてください。
        `,
        dangerouslyUseHTMLString: true,
        type: 'warning'
      })
      close()
      return
    }
    if (isDateIntervalExceedsOneYear(params.date_start, params.date_end)) {
      ElMessage({
        message: `
        商品点数の選択は、期間は1年間以内及び第二階層（LV2ジャンル）以下にしてください。
        `,
        dangerouslyUseHTMLString: true,
        type: 'warning'
      })
      close()
      return
    }
  }
  let timeout = 0
  const func = async () => {
    try {
      const result = await NDownLoad(
        copyparams,
        STAT_URL.GETPRICEDIFFERDATA,
        type
      )
      if (result === 20001) {
        if (timeout >= 20) {
          ElMessage.warning(
            'リクエストがタイムアウトしました。後でもう一度お試しください。!'
          )
          close()
        } else {
          setTimeout(() => {
            // 在2秒后执行
            timeout++
            func()
          }, 3000)
        }
      } else {
        close()
      }
    } catch (error) {
      close()
    }
  }
  func()
}

export function saveEcReportItem(params) {
  return _post(STAT_URL.SAVEECREPORTITEM, params)
}

export function getJanInfo(params) {
  return _post(STAT_URL.GETJANINFO, params)
}
export function _handleParams(params) {
  const paramscopy = cloneDeep(params)
  if (params.cid_path && params.cid_path.indexOf('self@') > -1) {
    const arr = params.cid_path.split('@')
    arr.splice(arr.length - 2, 1)
    paramscopy.cid_path = arr.join('@')
    paramscopy.is_own_category = 1
  }
  return paramscopy
}
