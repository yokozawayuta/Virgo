import { $t } from 'src/boot/i18n'
import store from 'src/store/index.js'

function useCalculation() {
  function getAllAuth(auth) {
    return store.getters['example/getAllAuth'](auth)
  }
  function getCalculationMapList() {
    const alist = []

    if (getAllAuth('AmazonCalculationV3')) {
      alist.push({ label: $t('$condition32'), value: 'v3' })
    }
    if (getAllAuth('AmazonCalculationV4')) {
      alist.push({ label: $t('$condition40'), value: 'v4' })
    }
    const aDefault = getADefaultCalculation()

    const anetlist = []

    if (getAllAuth('AmazonCalculationV4')) {
      anetlist.push({ label: $t('$condition32'), value: 'v3' })
    }

    const aNetDefault = getANetDefaultCalculation()

    const rlist = []

    if (getAllAuth('RakutenCalculationV1')) {
      rlist.push({ label: $t('$condition31'), value: 'v1' })
    }
    if (getAllAuth('RakutenCalculationV2')) {
      rlist.push({ label: $t('$condition32'), value: 'v2' })
    }
    // FIXME: Fix after auth being set
    // eslint-disable-next-line no-constant-condition
    if (true || getAllAuth('RakutenCalculationV3')) {
      rlist.push({ label: $t('$condition41'), value: 'v3' })
    }
    const rDefault = getRDefaultCalculation()

    const ylist = []

    if (getAllAuth('YahooCalculationV1')) {
      ylist.push({ label: $t('$condition35'), value: 'v1' })
    }
    if (getAllAuth('YahooCalculationV2')) {
      ylist.push({ label: $t('$condition36'), value: 'v2' })
    }
    if (getAllAuth('YahooCalculationV3')) {
      ylist.push({ label: $t('$condition40'), value: 'v3' })
    }
    const yDefault = getYDefaultCalculation()

    return new Map([
      [
        'amazon',
        {
          list: alist,
          tooltip: '',
          default: aDefault
        }
      ],
      [
        'amazontree',
        {
          list: alist,
          tooltip: '',
          default: aDefault
        }
      ],
      [
        'amazonNet',
        {
          list: anetlist,
          tooltip: '',
          default: aNetDefault
        }
      ],
      [
        'rakuten',
        {
          list: rlist,
          tooltip: $t('$condition37'),
          default: rDefault
        }
      ],
      [
        'yahoo',
        {
          list: ylist,
          tooltip: '',
          default: yDefault
        }
      ]
    ])
  }
  function getRDefaultCalculation() {
    const value = localStorage.getItem('rCalculation')
    const arr = []

    if (getAllAuth('RakutenCalculationV2')) {
      arr.push('v2')
    }
    // FIXME: Fix after auth being set
    // eslint-disable-next-line no-constant-condition
    if (true || getAllAuth('RakutenCalculationV3')) {
      arr.push('v3')
    }
    if (getAllAuth('RakutenCalculationV1')) {
      arr.push('v1')
    }
    if (arr.length > 0) {
      if (arr.includes(value)) {
        return value
      } else {
        return arr[0]
      }
    }
  }

  function getYDefaultCalculation() {
    const value = localStorage.getItem('yCalculation')
    const arr = []
    if (getAllAuth('YahooCalculationV2')) {
      arr.push('v2')
    }
    if (getAllAuth('YahooCalculationV3')) {
      arr.push('v3')
    }
    if (getAllAuth('YahooCalculationV1')) {
      arr.push('v1')
    }
    if (arr.length > 0) {
      if (arr.includes(value)) {
        return value
      } else {
        return arr[0]
      }
    }
  }

  function getADefaultCalculation() {
    const value = localStorage.getItem('aCalculation')
    const arr = []
    if (getAllAuth('AmazonCalculationV3')) {
      arr.push('v3')
    }
    if (getAllAuth('AmazonCalculationV4')) {
      arr.push('v4')
    }
    if (arr.length > 0) {
      if (arr.includes(value)) {
        return value
      } else {
        return arr[0]
      }
    }
  }

  function getANetDefaultCalculation() {
    const value = localStorage.getItem('aCalculation')
    const arr = []
    if (getAllAuth('AmazonCalculationV3')) {
      arr.push('v3')
    }
    if (arr.length > 0) {
      if (arr.includes(value)) {
        return value
      } else {
        return arr[0]
      }
    }
  }
  return {
    getADefaultCalculation,
    getANetDefaultCalculation,
    getYDefaultCalculation,
    getRDefaultCalculation,
    getCalculationMapList
  }
}

function initVuexCalculation(market, route) {
  if (route.query?.calculation) {
    store.commit('example/setCalculation', {
      market,
      calculation: route.query.calculation
    })
  }
}

function getCalculationName(market, cal) {
  const nameMap = {
    amazon: {
      v3: $t('$condition32'),
      v4: 'β版'
    },
    amazontree: {
      v3: $t('$condition32'),
      v4: 'β版'
    },
    amazonNet: {
      v3: $t('$condition32')
    },
    yahoo: {
      v1: $t('$condition35'),
      v2: $t('$condition36'),
      v3: 'β版'
    },
    rakuten: {
      v1: $t('$condition31'),
      v2: $t('$condition32')
    }
  }

  return nameMap[market][cal]
}

function getDashboardDefaultValue(market) {
  const calMap = {
    rakuten: 'v2',
    yahoo: 'v2',
    amazon: 'v3',
    amazontree: 'v3',
    amazonNet: 'v3'
  }
  return calMap[market]
}
export {
  useCalculation,
  initVuexCalculation,
  getCalculationName,
  getDashboardDefaultValue
}
