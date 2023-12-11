import { reactive, toRefs, onMounted } from 'vue'

import { $t } from 'src/boot/i18n'
import store from 'src/store/index.js'

function useCalculation(condition) {
  function getAllAuthEnt(auth) {
    return store.getters['example/getAllAuthEnt'](auth)
  }
  const state = reactive({
    calculationOptions: []
  })
  let calculationMap = null
  function getCalculationMapList() {
    const alist = []
    const aDefault = ''

    const rlist = []
    let rDefault = ''
    if (getAllAuthEnt('RakutenCalculationV1')) {
      rlist.push({ label: $t('$condition31'), value: 'v1' })
      rDefault = 'v1'
    }
    if (getAllAuthEnt('RakutenCalculationV2')) {
      rlist.push({ label: $t('$condition32'), value: 'v2' })
      rDefault = 'v2'
    }

    if (getAllAuthEnt('RakutenCalculationV1Default')) {
      rDefault = 'v1'
    }
    if (getAllAuthEnt('RakutenCalculationV2Default')) {
      rDefault = 'v2'
    }

    const ylist = []
    let yDefault = ''

    if (getAllAuthEnt('YahooCalculationV1')) {
      ylist.push({ label: $t('$condition35'), value: 'v1' })
      yDefault = 'v1'
    }
    if (getAllAuthEnt('YahooCalculationV2')) {
      ylist.push({ label: $t('$condition36'), value: 'v2' })
      yDefault = 'v2'
    }
    if (getAllAuthEnt('YahooCalculationV1Default')) {
      yDefault = 'v1'
    }
    if (getAllAuthEnt('YahooCalculationV2Default')) {
      yDefault = 'v2'
    }

    calculationMap = new Map([
      [
        'rakuten',
        {
          list: rlist,
          tooltip: $t('$condition37'),
          default: rDefault,
          market: 'rakuten'
        }
      ],
      [
        'yahoo',
        {
          list: ylist,
          tooltip: '',
          default: yDefault,
          market: 'yahoo'
        }
      ],
      [
        'amazon',
        {
          list: alist,
          tooltip: '',
          default: aDefault,
          market: 'amazon'
        }
      ]
    ])
  }
  getCalculationMapList()

  function initCondition() {
    const marketArr = ['rakuten', 'yahoo', 'amazon']
    marketArr.forEach((market) => {
      if (calculationMap.get(market).default) {
        condition.value[market.slice(0, 1) + '_calculation'] =
          calculationMap.get(market).default
      }
    })
  }

  function filterCalculation() {
    state.calculationOptions = Array.from(calculationMap.values()).filter(
      (item) => item.list.length > 1
    )
  }

  onMounted(() => {
    filterCalculation()
    initCondition()
  })

  return {
    ...toRefs(state)
  }
}
export { useCalculation }
