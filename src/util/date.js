// startDate Date类型
// endDate Date类型
import dayjs from 'dayjs'
function getMonthsInRange(startDate, endDate) {
  const months = []
  let currentMonth = new Date(startDate).getMonth()
  let currentYear = new Date(startDate).getFullYear()

  while (
    currentYear < new Date(endDate).getFullYear() ||
    (currentYear === new Date(endDate).getFullYear() &&
      currentMonth <= new Date(endDate).getMonth())
  ) {
    let date = new Date(currentYear, currentMonth)
    date = dayjs(date).format('YYYY-MM')
    months.push(date)
    currentMonth++
    if (currentMonth > 11) {
      currentMonth = 0
      currentYear++
    }
  }
  return months
}

// 获取最近指定长度的日期数组 length 需要的数组长度， type day month week ， unit month 时 超过几号这个月算第一个月， day 取前几天
function getDateArray(length, type, unit = 0) {
  const now = new Date()
  const date = now.getDate()
  let month = now.getMonth() * 1 + 1
  let year = now.getFullYear()
  const arr = []
  if (type === 'month') {
    // 月
    if (unit > date) {
      // 本月不算第一个月
      month = month - 1
    }
    for (let i = 0; i < length; i++) {
      if (month - 1 < 0) {
        year = year - 1
        month = month + 12
      }
      const str = year + '-' + month
      const date = dayjs(str).format('YYYY-MM')
      month = month - 1
      arr.push(date)
    }
  } else if (type === 'day') {
    for (let i = 0; i < length; i++) {
      arr.push(
        dayjs(new Date().getTime() - unit * 3600 * 24 * 1000).format(
          'YYYY-MM-DD'
        )
      )
      unit = unit + 1
    }
  }
  return arr
}
// 获取最近n个月的开始日期和结束日期
function getLastMonth(num, type) {
  const now = new Date()
  const month = now.getMonth() * 1 + 1
  const year = now.getFullYear()
  const lastYear = parseInt(num / 12)
  const lastMonth = num % 12
  let trueYear = 0
  let trueMonth = 0
  if (month - lastMonth < 0) {
    trueYear = year - lastYear - 1
    trueMonth = 12 + month - lastMonth
  } else {
    trueYear = year - lastYear
    trueMonth = month - lastMonth
  }
  let day = 0
  let endDate = ''
  if (month === 1) {
    day = 31
    endDate = dayjs(year - 1 + '-12-31').format('YYYY-MM-DD')
  } else {
    day = new Date(year, month - 1, 0).getDate()
    endDate = dayjs(year + '-' + (month - 1) + '-' + day).format('YYYY-MM-DD')
  }
  let startDate = dayjs(trueYear + '-' + trueMonth + '-01').format('YYYY-MM-DD')
  if (type === 'month') {
    startDate = dayjs(startDate).format('YYYY-MM')
    endDate = dayjs(endDate).format('YYYY-MM')
  }
  return [startDate, endDate]
}

/**
 * 日付を非破壊的に加減算する
 * 非破坏性地添加/减去日期
 * @param {Date} date
 * @param {'year' | 'month' | 'day'} period
 * @param {number} number
 * @return Date
 */
const getAddDate = (date, period, number) => {
  const retDate = structuredClone(date)

  if (number === 0) {
    return retDate
  }

  if (period === 'year') {
    retDate.setFullYear(date.getFullYear() + number)
  } else if (period === 'month') {
    /**
     * For example, if the current month has 31 days and the previous month has 29 days, the existing method will cause problems.
     */
    retDate.setMonth(date.getMonth() + number)
    retDate.getDate() < date.getDate() && retDate.setDate(0)
  } else if (period === 'day') {
    retDate.setDate(date.getDate() + number)
  } else {
    throw new Error('unknown period please check period')
  }

  return retDate
}
function isDateIntervalExceedsOneYear(date1, date2) {
  const oneYearInMonths = 12 // 一年的月份数
  date1 = new Date(date1)
  date2 = new Date(date2)
  const diffMonths =
    (date2.getFullYear() - date1.getFullYear()) * 12 +
    (date2.getMonth() - date1.getMonth()) // 两个日期之间的月份数差值

  return diffMonths >= oneYearInMonths
}

const getNewestMonth = () => {
  const now = new Date()
  const dateFormat = 'YYYY-MM'
  const dayOfMonth = now.getDate()
  const CurrentOrLastMonth = dayOfMonth <= 10 ? -1 : 0
  return dayjs(getAddDate(now, 'month', CurrentOrLastMonth)).format(dateFormat)
}

// yyyy-mm-dd now
const today = () => {
  const date = new Date()
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export {
  getAddDate,
  getMonthsInRange,
  getDateArray,
  getLastMonth,
  isDateIntervalExceedsOneYear,
  getNewestMonth,
  today
}
