<template>
  <ItemCompareDailyCondition
    v-if="market == 'amazon'"
    :conditionState="conditionState"
    @get-result="getTrendSales"
  />
  <ItemCompareDailyChart
    v-if="market == 'amazon'"
    type="day"
    class="q-mt-md"
    :loading="isLoading"
    @download="handleDownload"
  />
</template>
<script>
import { defineComponent, reactive, toRefs, ref, provide, onMounted } from 'vue'
import { useRoute } from 'vue-router'

import { getItemsTrendSales } from 'src/api/item.js'

import ItemCompareDailyChart from 'src/components/pages/item/compare/partials/ItemCompareDailyChart.vue'
import ItemCompareDailyCondition from 'src/components/pages/item/compare/partials/ItemCompareDailyCondition.vue'

import { initDate } from 'src/pages/shop/commonJs/date'
export default defineComponent({
  name: 'ItemCompareAmazon',
  components: {
    ItemCompareDailyCondition,
    ItemCompareDailyChart
  },
  props: {
    uniqueItemCodes: {
      default: []
    }
  },
  provides: ['dateStart', 'dateEnd', 'monthlySalesResult', 'trendRankResult'],
  setup(prop, { emit }) {
    const route = useRoute()
    const state = reactive({
      market: route.query?.Cpage || 'rakuten',
      uniqueItemCodes: prop.uniqueItemCodes
    })
    const trendDailySalesRef = ref('')
    provide('trendDailySales', trendDailySalesRef)
    const isLoading = ref(false)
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
      isLoading.value = true
      const dailyParams = {
        market: conditionState.market,
        unique_item_codes: conditionState.unique_item_code,
        date_type: conditionState.date_type,
        date_start: conditionState.startDate,
        date_end: conditionState.endDate,
        is_asin_group: route.query.is_asin_group
      }
      const response = await getItemsTrendSales(dailyParams).finally(() => {
        isLoading.value = false
      })
      trendDailySalesRef.value = response.data.data.list
      isLoading.value = false
    }
    onMounted(() => {
      getTrendSales()
      // Promise.all([getTrendSales()]).finally(() => {
      //   //
      // })
    })
    return {
      isLoading,
      conditionState,
      getTrendSales,
      currentBreadCrumb,
      ...toRefs(state)
    }
  }
})
</script>
