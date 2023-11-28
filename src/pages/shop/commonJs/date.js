import dayjs from 'dayjs'

import { getLocal } from '../list/compare/compare'
export function initDate(market) {
  const result = {
    dateStart: '',
    dateEnd: ''
  }

  result.dateStart = getLastMonth(market)
  result.dateEnd = getTwoDayBefore(market)
  if (market === 'amazon') {
    result.dateEnd = getFiveDayBefore()
  }
  return result
}
function getLastMonth(market) {
  const date = new Date()
  let year = date.getFullYear() // 当前年：四位数字
  let month = date.getMonth() // 当前月：0-11

  if (month === 0) {
    // 如果是0，则说明是1月份，上一个月就是去年的12月
    year -= 1
    month = 12
  }

  month = month < 10 ? '0' + month : month // 月份格式化：月份小于10则追加个0

  const lastMonth = year + '-' + month + '-01'
  if (
    getLocal(market + 'shop-dateRange')?.dayRange?.start &&
    (new Date(lastMonth).getTime() <
      new Date(
        getLocal(market + 'shop-dateRange')?.dayRange?.start
      ).getTime() ||
      new Date(lastMonth).getTime() >
        new Date(getLocal(market + 'shop-dateRange')?.dayRange?.end).getTime())
  ) {
    return getLocal(market + 'shop-dateRange')?.dayRange?.start
  } else {
    return lastMonth
  }
}

function getTwoDayBefore(market) {
  const date = new Date()
  date.setDate(date.getDate() - 2)
  if (
    getLocal(market + 'shop-dateRange')?.dayRange &&
    (date.getTime() >
      new Date(getLocal(market + 'shop-dateRange')?.dayRange?.end).getTime() ||
      date.getTime() <
        new Date(
          getLocal(market + 'shop-dateRange')?.dayRange?.start
        ).getTime())
  ) {
    return dayjs(getLocal(market + 'shop-dateRange')?.dayRange?.end).format(
      'YYYY-MM-DD'
    )
  } else {
    return dayjs(date).format('YYYY-MM-DD')
  }
}

function getFiveDayBefore() {
  const date = new Date()
  date.setDate(date.getDate() - 5)
  return dayjs(date).format('YYYY-MM-DD')
}

export function getShopMonth(market) {
  if (market === 'amazon') {
    return dayjs(new Date(getFiveDayBefore())).format('YYYY-MM')
  } else {
    return dayjs(new Date(getTwoDayBefore(market))).format('YYYY-MM')
  }
}
export function disabledDate(date) {
  const last14Month = new Date()
  last14Month.setMonth(last14Month.getMonth() - 14)
  if (date <= last14Month) {
    return true
  } else {
    return false
  }
}
