// decimals 小数点后保存的位数
function numFormat(num, decimals = 0) {
  if (num === undefined || num === null || num === '-') {
    return '-'
  }
  if (num === '') {
    return ''
  }
  num = num + ''
  const isNum = Number(num)
  if (isNaN(isNum)) {
    return num
  }
  if (num.indexOf('.') !== -1) {
    let ispositive = ''
    if (Number(num) < 0) {
      num = num.slice(1)
      ispositive = '-'
    }
    let newNum = num
    if (decimals >= 0) {
      const pow = Math.pow(10, decimals)
      newNum = Math.round(num * pow) / pow + ''
    }
    const oindexOf = newNum.indexOf('.')
    let intNum = oindexOf === -1 ? newNum : newNum.slice(0, oindexOf)
    intNum = Number(intNum).toLocaleString()
    if (oindexOf !== -1) {
      let decimalNum = newNum.slice(oindexOf + 1)
      if (decimalNum.length <= decimals) {
        const diff = decimals - decimalNum.length
        for (let i = 0; i < diff; i++) {
          decimalNum += '0'
        }
      }
      return ispositive + intNum + '.' + decimalNum
    } else {
      return ispositive + intNum
    }
  } else {
    let b = num.toString().replace(/(\d)(?=(?:\d{3})+$)/g, '$1,')
    if (decimals) {
      b = b + '.'
      for (let i = 0; i < decimals; i++) {
        b = b + '0'
      }
    }

    return b
  }
}

function getXox(num, defaultValue = '') {
  if (num === null || num === '') {
    return defaultValue
  }
  if (num === '-') {
    return '-'
  }
  return (num - 1) * 100
}

function addPercent(num, needSign = true) {
  if (num === null || num === '') {
    return ''
  }
  if (num === '-') {
    return '-'
  }
  if (num > 0 && needSign) {
    return '+' + num + '%'
  } else {
    return num + '%'
  }
}

function getShare(num, defaultValue = '') {
  if (num === null) {
    return defaultValue
  }
  if (num === '-') {
    return '-'
  }
  return addPercent(numFormat(num * 100, 2), false)
}

function getUpOrDown(num) {
  if (num === '-') {
    return ''
  }
  if (num === null) {
    return ''
  }
  if (typeof (num) === 'number') {
    if (num > 1) {
      return 'up'
    } else if (num < 1) {
      return 'down'
    } else {
      return ''
    }
  } else {
    return 'none'
  }
}
export { numFormat, getXox, addPercent, getUpOrDown, getShare }
