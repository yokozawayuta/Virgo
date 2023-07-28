<template>
  <div :class="[market == 'amazon' ? 'hide' : '']">
    <ItemCompareRankingChart :loading="loading" @download="handleDownload" />
    <ItemCompareRankingCondition @emitSearch="emitSearch" />
  </div>
</template>
<script>
import { defineComponent, reactive, toRefs, ref, provide, inject } from 'vue'
import { useRoute } from 'vue-router'

import { ITEM_URL } from 'src/api/item.js'
import { NDownLoad } from 'src/util/download'

import ItemCompareRankingChart from 'src/components/pages/item/compare/partials/ItemCompareRankingChart.vue'
import ItemCompareRankingCondition from 'src/components/pages/item/compare/partials/ItemCompareRankingCondition.vue'

export default defineComponent({
  name: 'ItemCompareRanking',
  components: {
    ItemCompareRankingCondition,
    ItemCompareRankingChart
  },
  provides: [
    'month',
    'dayStart',
    'dayEnd',
    'trendRankResult',
    'checkedUniqueItemCodes'
  ],
  props: {
    uniqueItemCodes: {
      default: []
    },
    loading: {
      default: false
    }
  },
  emits: ['emitSearch'],
  setup(prop, { emit }) {
    const route = useRoute()
    const dateRef = ref('')
    provide('month', dateRef)

    const state = reactive({
      market: route.query?.Cpage || 'rakuten',
      unique_item_codes: prop.uniqueItemCodes,
      result: inject('trendRankResult'),
      checkedUniqueItemCodes: inject('checkedUniqueItemCodes'),
      dayStart: inject('dayStart'),
      dayEnd: inject('dayEnd')
    })

    const emitSearch = () => {
      emit('emitSearch')
    }

    const handleDownload = (type) => {
      const params = {
        market: state.market,
        unique_item_codes: state.unique_item_codes,
        date_type: 'day',
        date_start: state.dayStart,
        date_end: state.dayEnd,
        dl_type: type
      }
      NDownLoad(params, ITEM_URL.GETITEMSTRENDRANK, type)
    }

    return {
      handleDownload,
      emitSearch,
      ...toRefs(state)
    }
  }
})
</script>
<style scope lang="scss">
.hide {
  display: none;
}
</style>
