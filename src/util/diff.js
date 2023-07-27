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
