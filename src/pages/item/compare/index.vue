<template>
  <ItemBreadcrumbOld />
  <Sales :uniqueItemCodes="uniqueItemCodes" @download="handleDownload" />
  <Ranking :uniqueItemCodes="uniqueItemCodes" />
  <ItemCompareResultTable @download="handleDownload" />
</template>
<script>
import { defineComponent, reactive, toRefs, ref, provide, watch } from 'vue'
import { useRoute } from 'vue-router'

import { ITEM_URL } from 'src/api/item.js'
import { NDownLoad } from 'src/util/download'

import {
  ItemBreadcrumbOld,
  ItemCompareResultTable
} from 'src/components/pages/item/'

import Ranking from 'src/pages/item/compare/Ranking.vue'
import Sales from 'src/pages/item/compare/Sales.vue'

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
      uniqueItemCodes: history.state.uniqueItemCodes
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

    const handleDownload = (type) => {
      const params = {
        market: state.market,
        unique_item_codes: state.uniqueItemCodes,
        date_type: 'month',
        date_start: dateStartRef.value,
        date_end: dateEndRef.value,
        dl_type: type
      }
      NDownLoad(params, ITEM_URL.GETITEMSTRENDSALES, type)
    }

    watch(
      () => checkedUniqueItemCodesRef.value?.length,
      () => {}
    )
    return {
      checkedUniqueItemCodesRef,
      handleDownload,
      ...toRefs(state)
    }
  }
})
</script>
