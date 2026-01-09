// startDate Date类型
// endDate Date类型
import dayjs from 'dayjs'

/**
 * 指定された開始日から終了日までの範囲の月を取得します。
 *
 * @param {string|Date} startDate - 範囲の開始日。日付文字列またはDateオブジェクトとして提供されます。
 * @param {string|Date} endDate - 範囲の終了日。日付文字列またはDateオブジェクトとして提供されます。
 * @returns {string[]} 指定された範囲内の各月を "YYYY-MM" 形式で含む文字列配列。
 */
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

/**
 * 指定された条件に基づいて日付の配列を生成します。
 * 获取最近指定长度的日期数组 length 需要的数组长度， type day month week ， unit month 时 超过几号这个月算第一个月， day 取前几天
 *
 * @param {number} length - 生成する日付の数。
 * @param {string} type - 日付の種類を指定します。"month"または"day"が有効です。
 * @param {number} [unit=0] - 基準日からの日数または月数。デフォルトは0です。
 * @returns {string[]} 生成された日付の配列。
 *
 * @example
 * // 月単位で過去12ヶ月の日付を取得する
 * getDateArray(12, 'month');
 *
 * @example
 * // 日単位で過去30日の日付を取得する
 * getDateArray(30, 'day');
 */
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

/**
 * 指定された月数前の月の開始日と終了日を計算します。
 * 获取最近n个月的开始日期和结束日期
 *
 * @param {number} num - 遡る月数。
 * @param {string} type - フォーマットのタイプ。'month'が指定された場合、YYYY-MM形式で返します。
 * @returns {string[]} 開始日と終了日を表す文字列の配列。
 */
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
 *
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

/**
 * 開始と終了の期間の間隔が1年以上かどうかを確認する関数
 *
 * @param {string|Date} date1 - 比較対象の最初の日付
 * @param {string|Date} date2 - 比較対象の2つ目の日付
 * @returns {boolean} 日付の間隔が1年以上の場合はtrue、それ以外の場合はfalseを返す
 */
function isDateIntervalExceedsOneYear(date1, date2) {
  const oneYearInMonths = 12 // 一年的月份数
  date1 = new Date(date1)
  date2 = new Date(date2)
  const diffMonths =
    (date2.getFullYear() - date1.getFullYear()) * 12 +
    (date2.getMonth() - date1.getMonth()) // 两个日期之间的月份数差值

  return diffMonths >= oneYearInMonths
}

/**
 * 現在の日付を基に最新の月を取得します。
 * 現在の日が月の10日以下の場合、2ヶ月前の月を取得します。
 * それ以外の場合は、1ヶ月前の月を取得します。
 *
 * @returns {string} 最新の月を'YYYY-MM'形式で返します。
 */
const getNewestMonth = () => {
  const now = new Date()
  const dateFormat = 'YYYY-MM'
  const dayOfMonth = now.getDate()
  const CurrentOrLastMonth = dayOfMonth <= 10 ? -2 : -1
  return dayjs(getAddDate(now, 'month', CurrentOrLastMonth)).format(dateFormat)
}

/**
 * 今日の日付を "YYYY-MM-DD" 形式の文字列で返します。
 *
 * @returns {string} 今日を "YYYY-MM-DD" 形式で
 */
const today = () => {
  const date = new Date()
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

/**
 * 日付を非破壊的に加減算する
 *
 * @param {Date} date
 * @param {'year' | 'month' | 'day'} period
 * @param {number} number
 * @return Date
 */

const Period = {
  year: 'year',
  month: 'month',
  day: 'day'
}
const getCalcDate = (date, period, number) => {
  const retDate = structuredClone(date)
  if (number === 0) {
    return retDate
  }
  switch (period) {
    case Period.year:
      retDate.setFullYear(date.getFullYear() + number)
      break
    case Period.month:
      retDate.setMonth(date.getMonth() + number)
      retDate.getDate() < date.getDate() && retDate.setDate(0)
      break
    case Period.day:
      retDate.setDate(date.getDate() + number)
      break
    default:
      retDate.setDate(date.getDate() + number)
      break
  }

  return retDate
}

const disabledDatePurchase = (time) => {
  const now = new Date()
  const sixDaysAgo = getCalcDate(now, Period.day, -4)
  const oneYearAgo = getCalcDate(sixDaysAgo, Period.year, -1)
  const fiveDaysAgo = getCalcDate(now, Period.day, -5)
  return (
    time.getTime() < oneYearAgo.getTime() ||
    time.getTime() > fiveDaysAgo.getTime()
  )
}

/**
 * start,end それぞれ前年の年月を返却する
 *
 * @example getYoyDate('2024-01', '2024-12') は { date_start: '2023-01', date_end: '2023-12' } となる
 * @example getYoyDate('2023-01', '2024-12') は { date_start: '2022-01', date_end: '2023-12' } となる
 * @example getYoyDate('2022-01', '2024-12') は { date_start: '2021-01', date_end: '2023-12' } となる
 *
 * @param start
 * @param end
 * @returns {{date_start: string, date_end: string}}
 */
const getYoyDate = (start, end) => {
  const startDate = parseDate(start)
  const endDate = parseDate(end)

  // 開始年月と終了年月を1年前にする
  const beginStart = { year: startDate.year - 1, month: startDate.month }
  const beginEnd = { year: endDate.year - 1, month: endDate.month }

  return {
    date_start: formatDate(beginStart),
    date_end: formatDate(beginEnd)
  }
}

/**
 * 直近の年月を返却する
 *
 * @example getRecentDate('2024-01', '2024-04') は { date_start: '2023-09', date_end: '2023-12' } となる
 * @example getRecentDate('2024-10', '2024-12') は { date_start: '2024-07', date_end: '2024-09' } となる
 * @example getRecentDate('2024-01', '2024-12') は { date_start: '2023-01', date_end: '2023-12' } となる
 * @example getRecentDate('2023-01', '2024-12') は { date_start: '2022-01', date_end: '2023-12' } となる
 * @example getRecentDate('2022-01', '2024-12') は { date_start: '2020-01', date_end: '2022-12' } となる
 *
 * @param start
 * @param end
 * @returns {{date_start: string, date_end: string}}
 */
const getRecentDate = (start, end) => {
  const addMonths = (year, month, num) => {
    let newYear = year
    let newMonth = month + num
    while (newMonth > 12) {
      newMonth -= 12
      newYear += 1
    }
    while (newMonth < 1) {
      newMonth += 12
      newYear -= 1
    }
    return { year: newYear, month: newMonth }
  }

  const startDate = parseDate(start)
  const endDate = parseDate(end)

  // 月数の計算
  const monthDiff =
    (endDate.year - startDate.year) * 12 + (endDate.month - startDate.month) + 1

  // 比較期間の開始月を計算
  const comparisonStart = addMonths(startDate.year, startDate.month, -monthDiff)

  // 比較期間の終了月を計算
  const comparisonEnd = addMonths(
    comparisonStart.year,
    comparisonStart.month,
    monthDiff - 1
  )

  return {
    date_start: formatDate(comparisonStart),
    date_end: formatDate(comparisonEnd)
  }
}

/**
 * YYYY-MM 形式の文字列を YYYY と MM に分割する
 *
 * @param dateStr
 * @returns {{year: *, month: *}}
 */
const parseDate = (dateStr) => {
  const [year, month] = dateStr.split('-').map(Number)
  return { year, month }
}

/**
 * YYYY と MM の文字列を YYYY-MM 形式に結合する
 *
 * @param year
 * @param month
 * @returns {`${string}-${string}`}
 */
const formatDate = ({ year, month }) => {
  const m = month < 10 ? `0${month}` : `${month}`
  return `${year}-${m}`
}

// 日付パターン検査
const datePatterns = {
  yearMonth: /^\d{4}-\d{2}$/, // "2025-05"
  fullDate: /^\d{4}-\d{2}-\d{2}$/, // "2025-05-23"
  isoWeek: /^\d{6}$/ // "202519"（2025年第19週）
}

function isYearMonth(str) {
  return datePatterns.yearMonth.test(str)
}
function isFullDate(str) {
  return datePatterns.fullDate.test(str)
}
function isISOWeek(str) {
  return datePatterns.isoWeek.test(str)
}

// 年・週 → その週の月曜日（UTC）
function getMondayOfISOWeek(year, week) {
  const jan4 = new Date(Date.UTC(year, 0, 4))
  const dayOfWeek = jan4.getUTCDay() === 0 ? 7 : jan4.getUTCDay()
  const monday = new Date(jan4)
  monday.setUTCDate(jan4.getUTCDate() - (dayOfWeek - 1) + (week - 1) * 7)
  return monday
}
// 月曜日から指定日数を足す
function addDaysUTC(date, days) {
  const d = new Date(date)
  d.setUTCDate(d.getUTCDate() + days)
  return d
}
// 週番号 → その週の日曜（UTC）
function getSundayOfISOWeek(year, week) {
  return addDaysUTC(getMondayOfISOWeek(year, week), 6)
}

// Date → "M/D" 形式
function formatMD(date) {
  return `${date.getUTCMonth() + 1}/${date.getUTCDate()}`
}

/**
 * Date → "YYYY/M/D" 形式
 * 例: new Date(Date.UTC(2025, 4, 12)) → "2025/5/12"
 */
export function formatYMD(date) {
  const fullYear = date.getUTCFullYear()
  const yy = String(fullYear % 100).padStart(2, '0') // 下2桁＋ゼロ埋め
  const m = date.getUTCMonth() + 1
  const d = date.getUTCDate()
  return `${yy}/${m}/${d}`
}

// 月次ラベル: "YYYY-MM" → "YYYYMM"
function formatYearMonthLabel(str) {
  return str.replace('-', '')
}

// ISO週ラベル: "202519" → "5/12~5/18"（例）
function formatISOWeekLabel(isoWeek) {
  const str = String(isoWeek)
  const year = +str.slice(0, 4)
  const week = +str.slice(4)
  const mon = getMondayOfISOWeek(year, week)
  const sun = getSundayOfISOWeek(year, week)
  return `${formatYMD(mon)} ~ ${formatYMD(sun)}`
}

/**
 * "YYYY-MM-DD" → "M/D~M/D" （その日〜6日後まで）
 * 例: "2025-05-12" → "5/12~5/18"
 */
export function formatFullDateRangeLabel(dateStr) {
  const [year, month, day] = dateStr.split('-').map(Number)
  const start = new Date(Date.UTC(year, month - 1, day))
  const end = addDaysUTC(start, 6)
  return `${formatYMD(start)} ~ ${formatYMD(end)}`
}

// 汎用ヘッダー用フォーマッタ
function formatHeaderLabel(item) {
  if (isYearMonth(item)) return formatYearMonthLabel(item)
  if (isFullDate(item)) return formatFullDateRangeLabel(item)
  if (isISOWeek(item)) return formatISOWeekLabel(item)
  return item
}

export {
  getAddDate,
  getMonthsInRange,
  getDateArray,
  getLastMonth,
  isDateIntervalExceedsOneYear,
  getNewestMonth,
  today,
  getCalcDate,
  disabledDatePurchase,
  getYoyDate,
  getRecentDate,
  datePatterns,
  isYearMonth,
  isFullDate,
  isISOWeek,
  getMondayOfISOWeek,
  addDaysUTC,
  getSundayOfISOWeek,
  formatMD,
  formatYearMonthLabel,
  formatISOWeekLabel,
  formatHeaderLabel
}
