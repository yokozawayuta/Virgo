// startDate Date类型
// endDate Date类型
import dayjs from 'dayjs'
function getMonthsInRange(startDate, endDate) {
  const months = []
  let currentMonth = startDate.getMonth()
  let currentYear = startDate.getFullYear()

  while (
    currentYear < endDate.getFullYear() ||
      (currentYear === endDate.getFullYear() && currentMonth <= endDate.getMonth())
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

export {
  getMonthsInRange
}
