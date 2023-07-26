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
// 节流
export function _throttle(fn) {
  let last
  let timer
  return function () {
    const th = this
    const args = arguments
    const now = +new Date()
    if (last && now - last < 1000) {
      clearTimeout(timer)
      timer = setTimeout(function () {
        last = now
        fn.apply(th, args)
      }, 1000)
    } else {
      last = now
      fn.apply(th, args)
    }
  }
}
// 防抖
export function _debounce(fn) {
  const delay = 1000
  let timer
  return function () {
    const th = this
    const args = arguments
    if (timer) {
      clearTimeout(timer)
    }
    timer = setTimeout(function () {
      timer = null
      fn.apply(th, args)
    }, delay)
  }
}
