import router from 'src/router/index.js'
import { ElMessage } from 'element-plus'
class ValidatorRules {
  dateIsSameOrBefore(dateStart, dateEnd, param) {
    dateStart = (new Date(dateStart)).getTime()
    dateEnd = (new Date(dateEnd)).getTime()
    if (dateStart > dateEnd) {
      return false
    } else {
      return true
    }
  }

  endIsBiggerThanStart(start, end) {
    if (start > end) {
      return false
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
    if (value !== undefined) {
      return true
    } else {
      return false
    }
  }
}

class ErrorHandle {
  linkToParamsMissing() {
    router.push({ name: '404' })
  }

  errorParams() {
    ElMessage.error('param is error')
  }
}

/*
    rules {
        key: {
                rules:[string || function'],
                params: [key1,key2], not necessay
                errorHandle: function || string
        }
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
    function validateOne(key, _this) {
      //   const rulePromise = []
      const values = []
      if (_this.rules[key].params) {
        _this.rules[key].params.forEach(key1 => {
          values.push(_this.args[key1])
        })
      } else {
        values.push(_this.args[key])
      }
      const ruleArr = _this.rules[key].rules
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
    for (const key in this.rules) {
      if (!validateOne(key, this)) {
        finalResult = false
        let errorHandle = null
        if (typeof this.rules[key].errorHandle === 'string') {
          const errorHandleInstance = new ErrorHandle()
          errorHandle = errorHandleInstance[this.rules[key].errorHandle]
        } else {
          errorHandle = this.rules[key].errorHandle
        }
        errorHandle()
      }
    }
    return finalResult
  }
}

export default Validator
