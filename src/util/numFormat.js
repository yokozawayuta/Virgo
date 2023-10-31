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
      let b = ''
      if (decimals) {
        b = b + '.'
        for (let i = 0; i < decimals; i++) {
          b = b + '0'
        }
      }
      return ispositive + intNum + b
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
  if (needSign && num[0] !== '-') {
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
  if (num * 1 === 0 || num * 1 === 1) {
    return addPercent(numFormat(num * 100, 0), false)
  } else {
    return addPercent(numFormat(num * 100, 2), false)
  }
}

function getUpOrDown(num) {
  if (num === '-') {
    return ''
  }
  if (num === null) {
    return ''
  }
  if (typeof num === 'number') {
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

function formatSalesUnit(item, decimals = 0, isAxisUnit = false) {
  if (item >= 100000000 && isAxisUnit) {
    return numFormat(item / 100000000, decimals) + '億円'
  } else if (item > 1000000) {
    return numFormat(item / 1000000, decimals) + '百万円'
  } else if (item >= 1000) {
    return numFormat(item / 1000, decimals) + '千円'
  } else if (isAxisUnit) {
    return numFormat(item, decimals) + '円'
  } else {
    return numFormat(item) + '円'
  }
}

function formatNumUnit(item, decimals = 0, isAxisUnit = false) {
  if (item >= 100000000 && isAxisUnit) {
    return numFormat(item / 100000000, decimals) + '億個'
  } else if (item > 1000000) {
    return numFormat(item / 1000000, decimals) + '百万個'
  } else if (item >= 1000) {
    return numFormat(item / 1000, decimals) + '千個'
  } else if (isAxisUnit) {
    return numFormat(item, decimals) + '個'
  } else {
    return numFormat(item) + '個'
  }
}

function formatSkuUnit(item, decimals = 0, isAxisUnit = false) {
  if (item >= 100000000 && isAxisUnit) {
    return numFormat(item / 100000000, decimals) + '億点'
  } else if (item > 1000000) {
    return numFormat(item / 1000000, decimals) + '百万点'
  } else if (item >= 1000) {
    return numFormat(item / 1000, decimals) + '千点'
  } else if (isAxisUnit) {
    return numFormat(item, decimals) + '点'
  } else {
    return numFormat(item) + '点'
  }
}

export {
  numFormat,
  getXox,
  addPercent,
  getUpOrDown,
  getShare,
  formatSalesUnit,
  formatNumUnit,
  formatSkuUnit
}
