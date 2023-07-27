import dayjs from 'dayjs'
import { ElMessage } from 'element-plus'

import { $t } from 'src/boot/i18n'
import router from 'src/router/index.js'
import { messageBox } from 'src/util/messagebox'
class ValidatorRules {
  // 传入的日期必须都有值, 结束日期比开始日期大
  dateIsSameOrBefore(dateStart, dateEnd, param) {
    dateStart = new Date(dateStart).getTime()
    dateEnd = new Date(dateEnd).getTime()
    if (dateStart > dateEnd) {
      return false
    } else {
      return true
    }
  }

  // 有且仅有当两个值都存在时 且 前者比后者大时才返回false
  endIsBiggerThanStart(start, end) {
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

  // 有且仅有当两个值都存在时 且 前者比后者大时才返回false
  timeEndIsBiggerThanStart(start, end) {
    if (start && end) {
      if (new Date(start).getTime() > new Date(end).getTime()) {
        return false
      } else {
        return true
      }
    } else {
      return true
    }
  }

  // 判断数组不能为空
  noEmptyArr(value, param) {
    if (value !== undefined && Array.isArray(value) && value.length >= 0) {
      return true
    } else {
      return false
    }
  }

  // 参数不能为空
  noEmpty(value, param) {
    if (value !== undefined && value !== '' && value !== null) {
      return true
    } else {
      return false
    }
  }

  // 日期间隔必须小于等于2个月
  dayRangInTwoMonth(dateStart, dateEnd) {
    const diffyear =
      new Date(dateEnd).getFullYear() - new Date(dateStart).getFullYear()
    const diffmonth =
      diffyear * 12 +
      new Date(dateEnd).getMonth() -
      new Date(dateStart).getMonth()
    if (diffmonth > 2) {
      return false
    } else {
      const diffDay =
        new Date(dateEnd).getDate() - new Date(dateStart).getDate()
      if (diffmonth < 2 || (diffmonth === 2 && diffDay <= 0)) {
        return true
      } else {
        return false
      }
    }
  }

  // 日期间隔必须小于等于14個月
  dayRangIn14Month(dateStart, dateEnd) {
    const diffyear =
      new Date(dateEnd).getFullYear() - new Date(dateStart).getFullYear()
    const diffmonth =
      diffyear * 12 +
      new Date(dateEnd).getMonth() -
      new Date(dateStart).getMonth()
    if (diffmonth > 14) {
      return false
    } else {
      const diffDay =
        new Date(dateEnd).getDate() - new Date(dateStart).getDate()
      if (diffmonth < 14 || (diffmonth === 14 && diffDay <= 0)) {
        return true
      } else {
        return false
      }
    }
  }

  // 日期间隔必须小于等于14天 且必传
  dayRangIn14Day(dateStart, dateEnd) {
    if (dateStart && dateEnd) {
      const date1 = dayjs(dateEnd)
      const diffDay = date1.diff(dateStart, 'day') + 1
      if (diffDay > 14) {
        return false
      } else {
        return true
      }
    } else {
      return false
    }
  }

  // 日期间隔必须小于等于14周 且必传
  dayRangIn14Week(dateStart, dateEnd) {
    console.log(dateStart, dateEnd)
    if (dateStart && dateEnd) {
      const diffDay = dateEnd - dateStart
      if (diffDay > 13) {
        return false
      } else {
        return true
      }
    } else {
      return false
    }
  }

  // 参数必须小于2的31次方
  maxNumber(...value) {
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

  // 销售量倍率（%）必须设定为大于100%的值
  rateMaxNumber(rate) {
    if (rate * 1 <= 100) {
      return false
    } else {
      return true
    }
  }

  // url格式是否正确
  isUrl(url) {
    const pattern = /^https?:\/\/.*$/
    return pattern.test(url)
  }
}

class ErrorHandle {
  linkToParamsMissing() {
    router.push({ name: '404' })
  }

  errorParams() {
    ElMessage.error('param is error')
  }

  errorDayMustInTwoMonth() {
    ElMessage.error('param is error')
  }

  errorMax() {
    ElMessage.error('文字数制限を超えています。')
  }

  errorTime() {
    messageBox($t('$dashboard_warning6'))
  }

  errorUrl() {
    ElMessage.error('正しいURLではありません')
  }
}

/*
    rules [
        {
                key: key
                rules:[string || function'],
                params: [key1,key2],     // Not necessay,
                                        //  If the rule function need other params, list all the params here,
                                            Otherwise, the rule function will use the param {key}
                errorHandle: function || string
        }
      ]
    }
*/
class Validator extends ValidatorRules {
  constructor(rules = {}, args) {
    super()
    this.rules = rules
    this.args = args
    return this
  }

  validate() {
    function validateOne(rule, _this) {
      const key = rule.key
      //   const rulePromise = []
      const values = []
      if (rule.params) {
        rule.params.forEach((key1) => {
          values.push(_this.args[key1])
        })
      } else {
        values.push(_this.args[key])
      }
      const ruleArr = rule.rules
      let result = true
      for (let i = 0; i < ruleArr.length; i++) {
        const rule = ruleArr[i]

        let method = null
        if (typeof rule === 'string') {
          method = _this[rule]
        } else {
          // type === funciton return ture or false
          method = rule
        }
        if (!method(...values, _this.args)) {
          result = false
          break
        }
      }
      return result
    }

    let finalResult = true
    for (let i = 0; i < this.rules.length; i++) {
      const rule = this.rules[i]
      if (!validateOne(rule, this)) {
        finalResult = false
        let errorHandle = null
        if (typeof rule.errorHandle === 'string') {
          const errorHandleInstance = new ErrorHandle()
          errorHandle = errorHandleInstance[rule.errorHandle]
        } else {
          errorHandle = rule.errorHandle
        }
        errorHandle()
        break
      }
    }
    return finalResult
  }
}

export default Validator
