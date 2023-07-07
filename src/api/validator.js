import dayjs from 'dayjs'
import { ElMessage } from 'element-plus'

import router from 'src/router/index.js'
class ValidatorRules {
  dateIsSameOrBefore(dateStart, dateEnd, param) {
    dateStart = new Date(dateStart).getTime()
    dateEnd = new Date(dateEnd).getTime()
    if (dateStart > dateEnd) {
      return false
    } else {
      return true
    }
  }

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

  noEmptyArr(value, param) {
    if (value !== undefined && Array.isArray(value) && value.length >= 0) {
      return true
    } else {
      return false
    }
  }

  noEmpty(value, param) {
    if (value !== undefined && value !== '' && value !== null) {
      return true
    } else {
      return false
    }
  }

  dayRangInTwoMonth(dateStart, dateEnd) {
    const date1 = dayjs(dateEnd)
    const diffDay = date1.diff(dateStart, 'day') + 1
    if (diffDay > 60) {
      return false
    } else {
      return true
    }
  }

  maxNumber(value) {
    const max = 2 ** 31
    if (value * 1 <= max) {
      return true
    } else {
      return false
    }
  }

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
