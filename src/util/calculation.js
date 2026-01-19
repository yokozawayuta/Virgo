import { $t } from '@/boot/i18n'
import store from '@/store/index.js'

function useCalculation() {
  function getAllAuth(auth) {
    return store.getters['example/getAllAuth'](auth)
  }
  function getCalculationMapList() {
    const alist = []

    if (getAllAuth('AmazonCalculationV3')) {
      alist.push({ label: $t('$amazonV3'), value: 'v3' })
    }
    if (getAllAuth('AmazonCalculationV4')) {
      alist.push({ label: $t('$amazonV4'), value: 'v4' })
    }
    if (getAllAuth('AmazonCalculationV5')) {
      alist.push({ label: $t('$amazonV5'), value: 'v5' })
    }
    const aDefault = getADefaultCalculation()

    const anetlist = []

    if (getAllAuth('AmazonCalculationV4')) {
      anetlist.push({ label: $t('$amazonV4'), value: 'v3' })
    }

    const aNetDefault = getANetDefaultCalculation()

    const rlist = []

    if (getAllAuth('RakutenCalculationV2')) {
      rlist.push({ label: $t('$rakutenV2'), value: 'v2' })
    }
    // FIXME: Fix after auth being set
    // eslint-disable-next-line no-constant-condition
    if (true || getAllAuth('RakutenCalculationV3')) {
      rlist.push({ label: $t('$rakutenV3'), value: 'v3' })
    }
    const rDefault = getRDefaultCalculation()

    const ylist = []

    if (getAllAuth('YahooCalculationV2')) {
      ylist.push({ label: $t('$yahooV2'), value: 'v2' })
    }
    if (getAllAuth('YahooCalculationV3')) {
      ylist.push({ label: $t('$yahooV3'), value: 'v3' })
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
          tooltip: '',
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
    // FIXME: Fix after auth being set
    // eslint-disable-next-line no-constant-condition
    if (true || getAllAuth('RakutenCalculationV3')) {
      arr.push('v3')
    }
    if (getAllAuth('RakutenCalculationV2')) {
      arr.push('v2')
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
    if (getAllAuth('YahooCalculationV3')) {
      arr.push('v3')
    }
    if (getAllAuth('YahooCalculationV2')) {
      arr.push('v2')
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
    if (getAllAuth('AmazonCalculationV5')) {
      arr.push('v5')
    }
    if (getAllAuth('AmazonCalculationV4')) {
      arr.push('v4')
    }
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
  // 优先从 URL 参数读取 calculation
  if (route.query?.calculation) {
    store.commit('example/setCalculation', {
      market,
      calculation: route.query.calculation
    })
  } else {
    // 从 localStorage 读取 calculation 并同步到 vuex
    const keyMap = {
      rakuten: 'rCalculation',
      yahoo: 'yCalculation',
      amazon: 'aCalculation',
      amazontree: 'aCalculation',
      amazonNet: 'aCalculation'
    }
    
    const localStorageKey = keyMap[market]
    if (localStorageKey) {
      const calculation = localStorage.getItem(localStorageKey)
      if (calculation) {
        store.commit('example/setCalculation', {
          market,
          calculation
        })
      }
    }
  }
}

function getCalculationName(market, cal) {
  const nameMap = {
    amazon: {
      v3: $t('$amazonV3'),
      v4: $t('$amazonV4'),
      v5: $t('$amazonV5'),
    },
    amazontree: {
      v3: $t('$amazonV3'),
      v4: $t('$amazonV4'),
      v5: $t('$amazonV5'),
    },
    amazonNet: {
      v3: $t('$amazonV3'),
    },
    yahoo: {
      v2: $t('$yahooV2'),
      v3: $t('$yahooV3'),
    },
    rakuten: {
      v2: $t('$rakutenV2'),
      v3: $t('$rakutenV3'),
    }
  }

  return nameMap[market][cal]
}

function getDashboardDefaultValue(market) {
  const calMap = {
    rakuten: 'v3',
    yahoo: 'v3',
    amazon: 'v5',
    amazontree: 'v5',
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
