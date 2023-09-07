import dayjs from 'dayjs'
import { diff_match_patch as DiffMatchPatch } from 'diff_match_patch'

const diffText = function (prevText, currentText) {
  const diffMatchPatch = new DiffMatchPatch()
  const diffResults = diffMatchPatch.diff_main(prevText, currentText)
  return diffResults
}
export const getHtml = function (text1, text, type) {
  if (text1 && text) {
    const diffResults = diffText(text1, text)
    let str = '<span>'
    if (type === 'pre') {
      // 旧名
      diffResults.forEach((item) => {
        if (item[0] === -1) {
          str += `<span class="delete-text">${item[1]}</span>`
        } else if (item[0] === 0) {
          str += `<span>${item[1]}</span>`
        }
      })
    } else {
      // 新名
      diffResults.forEach((item) => {
        if (item[0] === 1) {
          str += `<span class="add-text">${item[1]}</span>`
        } else if (item[0] === 0) {
          str += `<span>${item[1]}</span>`
        }
      })
    }
    str = str + '</span>'
    return str
  }
}
// 过滤对象中的空属性
export function filterParams(obj) {
  const _newPar = {}
  for (const key in obj) {
    // 如果对象属性的值不为空，就保存该属性（这里我做了限制，如果属性的值为0，保存该属性。如果属性的值全部是空格，属于为空。
    /**
     * QUESTION: Isn't this better?
     * if (obj[key] != null && `${obj[key]}`.trim().length) {
     */
    if (
      (obj[key] === 0 || obj[key] === false || obj[key]) &&
      obj[key].toString().replace(/(^\s*)|(\s*$)/g, '') !== ''
    ) {
      _newPar[key] = obj[key]
    }
  }
  return _newPar
}
export function getShopSession(key) {
  const result = sessionStorage.getItem('shopCode')
  let str = ''
  if (result) {
    const arr = JSON.parse(result)
    arr.forEach((item) => {
      if (item[0] === key) {
        str = item[1]
      }
    })
  }
  return str
}
export function setShopSession(key, data) {
  if (data && key) {
    const result = sessionStorage.getItem('shopCode')
    let obj = []
    let flag = true
    if (result) {
      obj = JSON.parse(result)
      obj.forEach((item) => {
        if (item[0] === key) {
          item[1] = data
          flag = false
        }
      })
    }
    if (flag) {
      obj.push([key, data])
    }
    sessionStorage.setItem('shopCode', JSON.stringify(obj))
  }
}

// 日期间隔必须小于等于m個月
export function dayRangInMonth(dateStart, dateEnd, m) {
  const diffyear =
    new Date(dateEnd).getFullYear() - new Date(dateStart).getFullYear()
  const diffmonth =
    diffyear * 12 +
    new Date(dateEnd).getMonth() -
    new Date(dateStart).getMonth()
  if (diffmonth > m) {
    return false
  } else {
    const diffDay = new Date(dateEnd).getDate() - new Date(dateStart).getDate()
    if (diffmonth < m || (diffmonth === m && diffDay <= 0)) {
      return true
    } else {
      return false
    }
  }
}
// 传入的日期必须都有值, 结束日期比开始日期大
export function dateIsSameOrBefore(dateStart, dateEnd, param) {
  dateStart = new Date(dateStart).getTime()
  dateEnd = new Date(dateEnd).getTime()
  if (dateStart > dateEnd) {
    return false
  } else {
    return true
  }
}
// 日期间隔必须小于等于m周
export function dayRangInWeek(dateStart, dateEnd, week) {
  if (dateEnd * 1 && dateStart * 1) {
    if (dateEnd - dateStart > week) {
      return false
    } else {
      return true
    }
  } else {
    return false
  }
}
// 选定周次必须小于当前日期的周次
export function weekIsNotFuture(start, end) {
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
    const d = Math.round((date1.valueOf() - date2.valueOf()) / 86400000)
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
// 有且仅有当两个值都存在时 且 前者比后者大时才返回false
export function endIsBiggerThanStart(start, end) {
  if ((start || start === 0) && (end || end === 0)) {
    if (start * 1 > end * 1) {
      return false
    } else {
      return true
    }
  } else {
    return true
  }
}
export function maxNumber(...value) {
  const max = 2 ** 31
  let flag = true
  value.forEach((item) => {
    if (item > max) {
      flag = false
    }
  })
  if (flag) {
    return true
  } else {
    return false
  }
}
// 日期间隔必须小于等于day天 且必传
export function dayRangInDay(dateStart, dateEnd, day) {
  if (dateStart && dateEnd) {
    const date1 = dayjs(dateEnd)
    const diffDay = date1.diff(dateStart, 'day') + 1
    if (diffDay > day) {
      return false
    } else {
      return true
    }
  } else {
    return false
  }
}
export function isAmazonSelfShop(shopCode) {
  const code = shopCode ? shopCode.toLowerCase() : ''
  console.log(code)
  if (
    ['3#:@00000000000000000000', '3#:@amazon', '3#:@an1vrqenfrjn5'].indexOf(
      code
    ) > -1
  ) {
    return true
  } else {
    return false
  }
}
export function getHtmlString(str) {
  if (typeof str !== 'string') return str

  const patterns = {
    '&lt;': '<',
    '&gt;': '>',
    '&amp;': '&',
    '&quot;': '"',
    '&#x27;': "'",
    '&#x60;': '`',
    '&times;': '×',
    '&plusmn;': '±',
    '&copy;': '©',
    '&reg;': '®',
    '&yen;': '¥',
    '&deg;': '°',
    '&larr;': '←',
    '&uarr;': '↑',
    '&rarr;': '→',
    '&darr;': '↓',
    '&hellip;': '…'
  }
  return str.replace(
    /&(lt|gt|amp|quot|#x27|#x60|times|plusmn|copy|reg|yen|deg|larr|uarr|rarr|darr|hellip);/g,
    function (match) {
      return patterns[match]
    }
  )
}
