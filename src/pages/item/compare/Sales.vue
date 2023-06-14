<template>
  <ItemCompareSalesCondition @emitSearch="fetchMonthlyData" />
  <ItemCompareSalesChart
    :loading="loading"
    :result="result"
    @download="emitDownload"
  />
</template>
<script>
import {
  defineComponent,
  reactive,
  toRefs,
  watch,
  onMounted,
  inject,
  nextTick
} from 'vue'
import { useRoute } from 'vue-router'

import { getItemsTrendSales, RESPONSE_CODE_SUCCESS } from 'src/api/item.js'

import {
  ItemCompareSalesChart,
  ItemCompareSalesCondition
} from 'src/components/pages/item/'

export default defineComponent({
  name: '',
  components: {
    ItemCompareSalesCondition,
    ItemCompareSalesChart
  },
  provides: [],
  injects: ['result', 'dateStart', 'dateEnd'],
  props: {
    uniqueItemCodes: {
      default: []
    }
  },
  emits: ['download'],
  setup(prop, { emit }) {
    const route = useRoute()

    const state = reactive({
      market: route.query?.Cpage || 'rakuten',
      loading: false,
      result: inject('result'),
      chartKey: 0,
      unique_item_codes: prop.uniqueItemCodes,
      monthOption: [],
      dateStart: inject('dateStart'),
      dateEnd: inject('dateEnd')
    })

    const fetchMonthlyData = () => {
      if (!state.dateStart || !state.dateEnd || !state.unique_item_codes) {
        return
      }
      const params = {
        market: state.market,
        unique_item_codes: state.unique_item_codes,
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
    }

    const emitDownload = (type) => {
      emit('download', type)
    }

    watch(
      () => state.dateEnd,
      () => {
        nextTick(() => {
          fetchMonthlyData()
        })
      }
    )

    onMounted(() => {
      //
    })

    return {
      emitDownload,
      fetchMonthlyData,
      ...toRefs(state)
    }
  }
})
</script>
<style lang="scss" scoped></style>
