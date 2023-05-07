
import dayjs from 'dayjs'
export function initDate() {
  const result = {
    dateStart: '',
    dateEnd: ''
  }
  const now = new Date()
  const lastMonth = new Date()
  lastMonth.setMonth(lastMonth.getMonth() - 1)
  result.dateStart = dayjs(lastMonth).format('YYYY-MM-DD')
  result.dateEnd = dayjs(now).format('YYYY-MM-DD')
  return result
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
