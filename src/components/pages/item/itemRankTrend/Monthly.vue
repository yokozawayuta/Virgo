<template>
  <ConditionFrame icon="fas fa-sliders-h">
    <el-form label-width="120px" label-position="left">
      <el-form-item :label="$t('$salesPeriod')" class="shop-form">
        <DateRange
          v-model:startMonth="dateStart"
          v-model:endMonth="dateEnd"
          :monthArr="monthOption"
          class="q-mr-md"
          @validate="validate"
        />
        <NButton colorType="blue" @click.stop="fetchMonthlyData()">
          {{ $t('$search') }}
        </NButton>
      </el-form-item>
    </el-form>
  </ConditionFrame>
  <ResultFrame>
    <div v-loading2="loading">
      <div class="q-mb-md">
        <ItemChartMonthlySales
          type="month"
          :data="result"
          :key="chartKey"
          @download="handleDownload"
        ></ItemChartMonthlySales>
      </div>
    </div>
  </ResultFrame>
</template>
<script>
import {
  defineComponent,
  reactive,
  toRefs,
  onMounted,
  nextTick,
  computed
} from 'vue'
import { useRoute } from 'vue-router'

import { debounce } from 'lodash'

import { getItemsTrendSales, RESPONSE_CODE_SUCCESS } from '@/api/item.js'
import { ConditionFrame, DateRange,NButton, ResultFrame } from '@/components/'
import ItemChartMonthlySales from '@/components/pages/item/itemRankTrend/partials/ItemChartMonthlySales.vue'
import { getLocal } from '@/pages/shop/list/compare/compare'
import store from '@/store/index.js'
import { downloadCsv, downloadExcel } from '@/util/'
import { getMonthsInRange } from '@/util/date.js'

export default defineComponent({
  name: 'ItemRankTrendMonthlyTrend',
  components: {
    ConditionFrame,
    ResultFrame,
    NButton,
    DateRange,
    ItemChartMonthlySales
  },
  props: {
    parentState: {
      default: [
        {
          unique_item_codes: []
        }
      ]
    }
  },
  setup(prop, { emit }) {
    const route = useRoute()
    const state = reactive({
      market: route.query?.Cpage || 'rakuten',
      unique_item_codes: prop.parentState.unique_item_codes,
      platform_shop_code: route.query?.platform_shop_code
        ? route.query.platform_shop_code
        : '',
      dateStart: '',
      dateEnd: '',
      loading: false,
      result: null,
      chartKey: 0,
      monthOption: [],
      passValidate: true
    })

    const OtherPeriod = computed(() =>
      store.getters['example/getAllAuth']('OtherPeriod')
    )
    const lastMax = () => {
      if (OtherPeriod.value) {
        return 13
      } else {
        return 5
      }
    }

    const generateMonthOption = () => {
      const monthRange = getLocal(state.market + 'shop-dateRange').monthRange
      state.monthOption = getMonthsInRange(monthRange.start, monthRange.end)
      state.dateStart =
        state.monthOption[
          state.monthOption.length - 1 > lastMax()
            ? state.monthOption.length - lastMax()
            : 0
        ]
      state.dateEnd = state.monthOption[state.monthOption.length - 1]
    }

    const fetchMonthlyData = debounce(() => {
      if (!state.passValidate) {
        return
      }
      const rawCode =
        route?.query?.unique_item_code || route?.query?.unique_item_codes || ''
      const normalizedCode = rawCode ? decodeURIComponent(rawCode) : ''
      const uic =
        state.platform_shop_code !== ''
          ? [normalizedCode]
          : state.unique_item_codes && state.unique_item_codes.length
          ? state.unique_item_codes
          : normalizedCode
          ? [normalizedCode]
          : []

      const params = {
        market: state.market,
        unique_item_codes: uic,
        date_type: 'month',
        date_start: state.dateStart,
        date_end: state.dateEnd
      }
      state.loading = true
      if (state.result) {
        state.result = null
      }
      getItemsTrendSales(params)
        .then((res) => {
          if (res.data.code === RESPONSE_CODE_SUCCESS) {
            state.chartKey++
            state.result = res.data.data
          }
        })
        .finally(() => {
          state.loading = false
        })
    }, 500)

    const downloadData = () => {
      const monthlySalesTitles = state.result.total_data.top_sum.trend.map(
        (element) => {
          const replacedDate = element.date.replace('-', '')
          return `${replacedDate}売上指数`
        }
      )
      const monthlyNumTitles = state.result.total_data.top_sum.trend.map(
        (element) => {
          const replacedDate = element.date.replace('-', '')
          return `${replacedDate}販売個数（個）`
        }
      )

      const header = [
        '商品名',
        'ショップ名',
        'url',
        '画像URL',
        ...monthlySalesTitles,
        ...monthlyNumTitles
      ]

      const contentData = state.result.list.map((element) => {
        const sales = element.trend.map((trendElement) => {
          return trendElement.sales
        })
        const itemNumbers = element.trend.map((trendElement) => {
          return trendElement.num
        })
        return [
          element.info.item_title,
          element.info.shop_title,
          element.info.item_url,
          element.info.item_image,
          ...sales,
          ...itemNumbers
        ]
      })

      return [header, ...contentData]
    }

    const handleDownload = (type) => {
      const outputData = downloadData()
      if (type === 'csv') {
        downloadCsv(outputData)
      } else {
        downloadExcel(outputData)
      }
    }
    const validate = () => {
      nextTick(() => {
        state.passValidate = true
        if (state.dateStart && state.dateEnd) {
          const date1 = new Date(state.dateStart)
          const date2 = new Date(state.dateEnd)
          if (Date.parse(date1) > Date.parse(date2)) {
            state.passValidate = false
          }
        }
      })
    }
    generateMonthOption()

    onMounted(() => {
      fetchMonthlyData()
    })

    return {
      validate,
      fetchMonthlyData,
      handleDownload,
      ...toRefs(prop),
      ...toRefs(state)
    }
  }
})
</script>
<style scoped lang="scss">
:deep(.margin_6) {
  margin: 6px !important;
}

:deep(.el-form-item__label) {
  align-items: center;
  height: 44px;
}

:deep(.errorMsg) {
  line-height: 44px;
  margin-bottom: 0;
  margin-left: 6px;
}

:deep(.el-input__wrapper) {
  width: 116px;
}

:deep(.el-form-item) {
  margin-bottom: 0;
}
</style>
