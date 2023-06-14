<template>
  <ItemCompareSalesCondition @emitSearch="fetchMonthlyData" />
  <ItemCompareSalesChart
    :loading="loading"
    :result="result"
    @download="handleDownload"
  />
</template>
<script>
import {
  defineComponent,
  reactive,
  toRefs,
  ref,
  watch,
  onMounted,
  provide,
  nextTick
} from 'vue'
import { useRoute } from 'vue-router'

import {
  getItemsTrendSales,
  ITEM_URL,
  RESPONSE_CODE_SUCCESS
} from 'src/api/item.js'
import { NDownLoad } from 'src/util/download'

import ItemCompareSalesChart from 'src/pages/item/compare/ItemCompareSalesChart.vue'
import ItemCompareSalesCondition from 'src/pages/item/compare/ItemCompareSalesCondition.vue'

export default defineComponent({
  name: '',
  components: {
    ItemCompareSalesCondition,
    ItemCompareSalesChart
  },
  provides: [],
  props: {
    uniqueItemCodes: {
      default: []
    }
  },
  emits: [],
  setup(prop, { emit }) {
    const route = useRoute()
    const dateStartRef = ref('')
    provide('dateStart', dateStartRef)
    const dateEndRef = ref('')
    provide('dateEnd', dateEndRef)

    const state = reactive({
      market: route.query?.Cpage || 'rakuten',
      loading: false,
      result: [],
      chartKey: 0,
      unique_item_codes: prop.uniqueItemCodes,
      monthOption: []
    })

    const fetchMonthlyData = () => {
      if (
        !dateEndRef.value ||
        !dateStartRef.value ||
        !state.unique_item_codes
      ) {
        return
      }
      const params = {
        market: state.market,
        unique_item_codes: state.unique_item_codes,
        date_type: 'month',
        date_start: dateStartRef.value,
        date_end: dateEndRef.value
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
    }
    fetchMonthlyData()

    const handleDownload = (type) => {
      const params = {
        market: route.query?.Cpage || 'rakuten',
        unique_item_codes: state.unique_item_codes,
        date_type: 'month',
        date_start: dateStartRef.value,
        date_end: dateEndRef.value,
        dl_type: type
      }
      NDownLoad(params, ITEM_URL.GETITEMSTRENDSALES, type)
    }

    watch(
      () => dateEndRef,
      () => {
        //
        nextTick(() => {
          //
        })
      }
    )
    onMounted(() => {
      //
      fetchMonthlyData()
    })
    return {
      fetchMonthlyData,
      handleDownload,
      ...toRefs(state)
    }
  }
})
</script>
<style lang="scss" scoped></style>
