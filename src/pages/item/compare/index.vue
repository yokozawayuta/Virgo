<template>
  <ItemBreadcrumbOld v-if="!isShop" />
  <div class="main-box item">
    <ItemCompareDailyCondition
      v-if="market == 'amazon'"
      :conditionState="conditionState"
      @get-result="getTrendSales"
    />
    <ItemCompareDailyChart
      v-if="market == 'amazon'"
      type="day"
      class="q-mt-md"
      :key="chartKey"
      @download="handleDownload"
    />
    <Sales
      :loading="loading"
      @download="handleDownload"
      @emitSearch="fetchMonthlyData"
    />
    <Ranking
      :uniqueItemCodes="uniqueItemCodes"
      :loading="loading2"
      @emitSearch="fetchDailyData"
    />
    <ItemCompareResultTable
      @download="handleDownload"
      @emitSearch="fetchData"
      @validate="validate"
    />
  </div>
</template>
<script>
import {
  defineComponent,
  reactive,
  toRefs,
  ref,
  provide,
  watch,
  nextTick,
  onMounted
} from 'vue'
import { useRoute } from 'vue-router'

import {
  getItemsTrendRank,
  getItemsTrendSales,
  ITEM_URL,
  RESPONSE_CODE_SUCCESS
} from 'src/api/item.js'
import { NDownLoad } from 'src/util/download'

import { ItemBreadcrumbOld } from 'src/components/pages/item/'
import Ranking from 'src/components/pages/item/compare/Ranking.vue'
import Sales from 'src/components/pages/item/compare/Sales.vue'
import ItemCompareDailyChart from 'src/components/pages/item/compare/partials/ItemCompareDailyChart.vue'
import ItemCompareDailyCondition from 'src/components/pages/item/compare/partials/ItemCompareDailyCondition.vue'
import ItemCompareResultTable from 'src/components/pages/item/compare/partials/ItemCompareResultTable.vue'

import { initDate } from 'src/pages/shop/commonJs/date'
import { getCompareShop } from 'src/pages/shop/list/compare/compare.js'
export default defineComponent({
  name: 'ItemCompareIndex',
  components: {
    ItemBreadcrumbOld,
    Sales,
    Ranking,
    ItemCompareResultTable,
    ItemCompareDailyCondition,
    ItemCompareDailyChart
  },
  provides: ['dateStart', 'dateEnd', 'monthlySalesResult', 'trendRankResult'],
  setup(_, { emit }) {
    const route = useRoute()
    const state = reactive({
      market: route.query?.Cpage || 'rakuten',
      uniqueItemCodes: history.state.uniqueItemCodes,
      loading: false,
      loading2: false,
      isShop: route.path.indexOf('/shop/') > -1,
      passValidate: true
    })
    const dateStartRef = ref('')
    provide('dateStart', dateStartRef)
    const dateEndRef = ref('')
    provide('dateEnd', dateEndRef)
    const monthlySalesResultRef = ref('')
    provide('monthlySalesResult', monthlySalesResultRef)
    const trendRankResultRef = ref('')
    provide('trendRankResult', trendRankResultRef)
    const checkedUniqueItemCodesRef = ref([])
    provide('checkedUniqueItemCodes', checkedUniqueItemCodesRef)

    const dayStartRef = ref('')
    provide('dayStart', dayStartRef)
    const dayEndRef = ref('')
    provide('dayEnd', dayEndRef)

    const handleDownload = (type) => {
      const params = {
        market: state.market,
        unique_item_codes: state.uniqueItemCodes,
        date_type: 'month',
        chartKey: 0,
        date_start: dateStartRef.value,
        date_end: dateEndRef.value,
        dl_type: type
      }
      NDownLoad(params, ITEM_URL.GETITEMSTRENDSALES, type)
    }

    const fetchDailyData = () => {
      if (!dayStartRef.value) {
        return
      }
      state.loading2 = true
      if (state.result) {
        state.result.value = null
      }

      let uic = []
      const itemData = state.isShop
        ? getCompareShop((route.query.Cpage || 'rakuten') + 'NewItemIds')
        : JSON.parse(
            localStorage.getItem(state.market + '-item-compareItems') || '[]'
          )
      uic = itemData.map((item) => {
        return item.unique_item_code
      })

      const params = {
        market: state.market,
        unique_item_codes: uic,
        date_type: 'day',
        date_start: dayStartRef.value,
        date_end: dayEndRef.value
      }
      getItemsTrendRank(params)
        .then((res) => {
          if (res.data.code === RESPONSE_CODE_SUCCESS) {
            state.chartKey++
            trendRankResultRef.value = res.data.data
          }
        })
        .finally(() => {
          state.loading2 = false
        })
    }

    const fetchMonthlyData = () => {
      if (!state.passValidate) {
        return
      }
      let uic = []
      const itemData = state.isShop
        ? getCompareShop((route.query.Cpage || 'rakuten') + 'NewItemIds')
        : JSON.parse(
            localStorage.getItem(state.market + '-item-compareItems') || '[]'
          )
      uic = itemData.map((item) => {
        return item.unique_item_code
      })
      if (!dayStartRef.value || !dayEndRef.value || !uic) {
        return
      }

      const params = {
        market: state.market,
        unique_item_codes: uic,
        date_type: 'month',
        date_start: dateStartRef.value,
        date_end: dateEndRef.value
      }
      state.loading = true
      if (monthlySalesResultRef.value) {
        monthlySalesResultRef.value = null
      }
      getItemsTrendSales(params)
        .then((res) => {
          if (res.data.code === RESPONSE_CODE_SUCCESS) {
            state.chartKey++
            monthlySalesResultRef.value = res.data.data
          }
        })
        .finally(() => {
          state.loading = false
        })
    }

    const fetchData = () => {
      fetchDailyData()
      fetchMonthlyData()
    }

    const validate = () => {
      nextTick(() => {
        state.passValidate = true
        if (dateStartRef.value && dateEndRef.value) {
          const date1 = new Date(dateStartRef.value)
          const date2 = new Date(dateEndRef.value)
          if (Date.parse(date1) > Date.parse(date2)) {
            state.passValidate = false
          }
        }
      })
    }

    // for amazon
    const trendDailySalesRef = ref('')
    provide('trendDailySales', trendDailySalesRef)
    const isLoading3 = ref(false)
    const { dateStart, dateEnd } = initDate('amazon')

    const conditionState = reactive({
      market: 'amazon',
      date_type: 'day',
      reportType: 1,
      unique_item_code: state.uniqueItemCodes,
      startDate: dateStart,
      endDate: dateEnd
    })

    const currentBreadCrumb = ref([])
    const getTrendSales = async () => {
      isLoading3.value = true
      const params = {
        market: conditionState.market,
        unique_item_codes: conditionState.unique_item_code,
        date_type: conditionState.date_type,
        date_start: conditionState.startDate,
        date_end: conditionState.endDate
      }
      const response = await getItemsTrendSales(params)
      trendDailySalesRef.value = response.data.data.list
      isLoading3.value = false
    }

    watch(
      () => dayStartRef.value,
      () => {
        if (dayStartRef.value) {
          fetchDailyData()
        }
      }
    )

    onMounted(() => {
      Promise.all([getTrendSales()]).finally(() => {
        //
      })
    })

    return {
      conditionState,
      getTrendSales,
      currentBreadCrumb,
      validate,
      handleDownload,
      fetchData,
      fetchDailyData,
      fetchMonthlyData,
      ...toRefs(state)
    }
  }
})
</script>
<style scoped lang="scss">
.main-box {
  background: #fff;
  border: 1px solid transparent;
  box-shadow: 0 2px 3px rgb(0 0 0 / 15%);
  margin-bottom: 40px;
  padding: 0 20px 20px;
}
</style>
