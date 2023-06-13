<template>
  <ItemCompareRankingChart
    :loading="loading"
    :result="result"
    @download="handleDownload"
  />
  <ItemCompareRankingCondition @emitSearch="fetchDailyData" />
</template>
<script>
import { defineComponent, reactive, toRefs, ref, onMounted, provide } from 'vue'
import { useRoute } from 'vue-router'

import {
  getItemTrackData,
  ITEM_URL,
  RESPONSE_CODE_SUCCESS
} from 'src/api/item.js'
import { NDownLoad } from 'src/util/download'

import ItemCompareRankingChart from 'src/pages/item/compare/ItemCompareRankingChart.vue'
import ItemCompareRankingCondition from 'src/pages/item/compare/ItemCompareRankingCondition.vue'

export default defineComponent({
  name: '',
  components: {
    ItemCompareRankingCondition,
    ItemCompareRankingChart
  },
  provides: [],
  props: {},
  emits: [],
  setup() {
    const route = useRoute()
    const dateRef = ref('')
    provide('date', dateRef)
    const dateStartRef = ref('')
    provide('dateStart', dateStartRef)
    const dateEndRef = ref('')
    provide('dateEnd', dateEndRef)

    // FIXME: hard coding
    const state = reactive({
      market: route.query?.Cpage || 'rakuten',
      loading: false,
      result: null,
      chartKey: 0,
      unique_item_codes: ['1#:@book#:@17426878'],
      catalog_id: 72537
    })
    const fetchDailyData = () => {
      state.loading = true
      if (state.result) {
        state.result = null
      }
      const forItemParams = {
        market: state.market,
        unique_item_code: state.unique_item_codes[0],
        date_start: dateStartRef.value,
        date_end: dateEndRef.value,
        catalog_id: state.catalog_id,
        track_type: 'title',
        page: 1,
        page_size: 100
      }
      // FIXME: wrong API
      getItemTrackData(forItemParams)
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

    // FIXME: wrong API
    const handleDownload = (type) => {
      const params = {
        market: route.query?.Cpage || 'rakuten',
        unique_item_codes: state.unique_item_codes,
        date_type: 'day',
        date_start: dateStartRef.value,
        date_end: dateEndRef.value,
        dl_type: type
      }
      NDownLoad(params, ITEM_URL.GETITEMSTRENDSALES, type)
    }

    onMounted(() => {
      //
    })

    return {
      dateStartRef,
      dateEndRef,
      handleDownload,
      fetchDailyData,
      ...toRefs(state)
    }
  }
})
</script>
<style lang="scss" scoped></style>
