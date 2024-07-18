import { reactive, toRefs, onMounted } from 'vue'

import { $t } from 'src/boot/i18n'
import store from 'src/store/index.js'

function useCalculation(condition) {
  function getAllAuth(auth) {
    return store.getters['example/getAllAuth'](auth)
  }
  const state = reactive({
    calculationOptions: []
  })
  let calculationMap = null
  function getCalculationMapList() {
    const alist = []
    let aDefault = ''

    if (getAllAuth('AmazonCalculationV3')) {
      alist.push({ label: $t('$condition32'), value: 'v3' })
      aDefault = 'v3'
    }

    if (getAllAuth('AmazonCalculationV4')) {
      alist.push({ label: $t('$condition40'), value: 'v4' })
      aDefault = 'v3'
    }

    if (getAllAuth('AmazonCalculationV3Default')) {
      aDefault = 'v3'
    }

    if (getAllAuth('AmazonCalculationV4Default')) {
      aDefault = 'v4'
    }

    const rlist = []
    let rDefault = ''
    if (getAllAuth('RakutenCalculationV1')) {
      rlist.push({ label: $t('$condition31'), value: 'v1' })
      rDefault = 'v1'
    }
    if (getAllAuth('RakutenCalculationV2')) {
      rlist.push({ label: $t('$condition32'), value: 'v2' })
      rDefault = 'v2'
    }

    // TODO: Change after SKU auth name decided
    // eslint-disable-next-line no-constant-condition
    if (true || getAllAuth('RakutenCalculationSKU')) {
      rlist.push({ label: $t('$condition41'), value: 'sku' })
      rDefault = 'sku'
    }

    if (getAllAuth('RakutenCalculationV1Default')) {
      rDefault = 'v1'
    }
    if (getAllAuth('RakutenCalculationV2Default')) {
      rDefault = 'v2'
    }

    // TODO: Change after SKU auth name decided
    // eslint-disable-next-line no-constant-condition
    if (true || getAllAuth('RakutenCalculationSKUDefault')) {
      rDefault = 'sku'
    }

    const ylist = []
    let yDefault = ''

    if (getAllAuth('YahooCalculationV1')) {
      ylist.push({ label: $t('$condition35'), value: 'v1' })
      yDefault = 'v2'
    }

    if (getAllAuth('YahooCalculationV2')) {
      ylist.push({ label: $t('$condition36'), value: 'v2' })
      yDefault = 'v2'
    }

    if (getAllAuth('YahooCalculationV3')) {
      ylist.push({ label: $t('$condition40'), value: 'v3' })
      yDefault = 'v2'
    }

    if (getAllAuth('YahooCalculationV2Default')) {
      yDefault = 'v2'
    }
    if (getAllAuth('YahooCalculationV3Default')) {
      yDefault = 'v3'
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
