<template>
  <ItemBreadcrumbOld v-if="!isShop" />
  <div class="main-box item">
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
  nextTick
} from 'vue'
import { useRoute } from 'vue-router'

// import { cloneDeep } from 'lodash'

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
import ItemCompareResultTable from 'src/components/pages/item/compare/partials/ItemCompareResultTable.vue'

import { getCompareShop } from 'src/pages/shop/list/compare/compare.js'
export default defineComponent({
  name: 'ItemCompareIndex',
  components: {
    ItemBreadcrumbOld,
    Sales,
    Ranking,
    ItemCompareResultTable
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
      // const checked = cloneDeep(checkedUniqueItemCodesRef.value)
      let uic = []
      const itemData = state.isShop
        ? getCompareShop((route.query.Cpage || 'rakuten') + 'NewItemIds')
        : JSON.parse(
            localStorage.getItem(state.market + '-item-compareItems') || '[]'
          )
      uic = itemData.map((item) => {
        return item.unique_item_code
      })
      // if (state.isShop) {

      // } else {
      //   uic =
      //     checked?.length !== 0 &&
      //     checked?.length < state.uniqueItemCodes?.length
      //       ? checked
      //       : state.uniqueItemCodes
      // }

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
      // if (!state.isShop) {
      //   if (!dayStartRef.value || !dayEndRef.value || !state.uniqueItemCodes) {
      //     return
      //   }
      //   const checked = cloneDeep(checkedUniqueItemCodesRef.value)
      //   uic =
      //     checked?.length !== 0 &&
      //     checked?.length < state.uniqueItemCodes?.length
      //       ? checked
      //       : state.uniqueItemCodes
      // } else {

      // }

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

    watch(
      () => dayStartRef.value,
      () => {
        if (dayStartRef.value) {
          fetchDailyData()
        }
      }
    )

    return {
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
