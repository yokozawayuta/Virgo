// startDate Date类型
// endDate Date类型
import dayjs from 'dayjs'
function getMonthsInRange(startDate, endDate) {
  const months = []
  let currentMonth = new Date(startDate).getMonth()
  let currentYear = new Date(startDate).getFullYear()

  while (
    currentYear < new Date(endDate).getFullYear() ||
      (currentYear === new Date(endDate).getFullYear() && currentMonth <= new Date(endDate).getMonth())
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
  if (type === 'month') { // 月
    if (unit > date) { // 本月不算第一个月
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
      arr.push(dayjs(new Date().getTime() - unit * 3600 * 24 * 1000).format('YYYY-MM-DD'))
      unit = unit + 1
    }
  }
  return arr
}

export {
  getMonthsInRange,
  getDateArray
}
