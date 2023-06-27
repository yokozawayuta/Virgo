<template>
  <ItemCompareRankingChart :loading="loading" @download="handleDownload" />
  <ItemCompareRankingCondition @emitSearch="fetchDailyData" />
</template>
<script>
import {
  defineComponent,
  reactive,
  toRefs,
  ref,
  onMounted,
  provide,
  watch,
  inject
} from 'vue'
import { useRoute } from 'vue-router'

import {
  getItemsTrendRank,
  ITEM_URL,
  RESPONSE_CODE_SUCCESS
} from 'src/api/item.js'
import { NDownLoad } from 'src/util/download'

import {
  ItemCompareRankingChart,
  ItemCompareRankingCondition
} from 'src/components/pages/item/'

export default defineComponent({
  name: 'ItemCompareRanking',
  components: {
    ItemCompareRankingCondition,
    ItemCompareRankingChart
  },
  provides: ['month', 'dayStart', 'dayEnd', 'trendRankResult'],
  props: {
    uniqueItemCodes: {
      default: []
    }
  },
  emits: [],
  setup(prop, { emit }) {
    const route = useRoute()
    const dateRef = ref('')
    provide('month', dateRef)
    const dayStartRef = ref('')
    provide('dayStart', dayStartRef)
    const dayEndRef = ref('')
    provide('dayEnd', dayEndRef)

    const state = reactive({
      market: route.query?.Cpage || 'rakuten',
      loading: false,
      unique_item_codes: prop.uniqueItemCodes,
      result: inject('trendRankResult'),
      checkedUniqueItemCodes: inject('checkedUniqueItemCodes')
    })
    const fetchDailyData = () => {
      if (!dayStartRef.value) {
        return
      }
      state.loading = true
      if (state.result) {
        state.result.value = null
      }
      const uic =
        state.checkedUniqueItemCodes?.length !== 0 &&
        state.checkedUniqueItemCodes?.length < state.unique_item_codes?.length
          ? state.checkedUniqueItemCodes
          : state.unique_item_codes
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
            state.result = res.data.data
          }
        })
        .finally(() => {
          state.loading = false
        })
    }

    const handleDownload = (type) => {
      const params = {
        market: state.market,
        unique_item_codes: state.unique_item_codes,
        date_type: 'day',
        date_start: dayStartRef.value,
        date_end: dayEndRef.value,
        dl_type: type
      }
      NDownLoad(params, ITEM_URL.GETITEMSTRENDRANK, type)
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
      //
    })

    return {
      handleDownload,
      fetchDailyData,
      ...toRefs(state)
    }
  }
})
</script>
