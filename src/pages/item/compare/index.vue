<template>
  <ItemBreadcrumbOld v-if="isOld" />
  <Suspense v-else>
    <ItemBreadCrumb :current-bread-crumb="currentBreadCrumb" />
    <template #fallback>
      <p style="padding: 0 26px">Loading...</p>
    </template>
  </Suspense>
  <Sales :uniqueItemCodes="uniqueItemCodes" @download="handleDownload" />
  <Ranking :uniqueItemCodes="uniqueItemCodes" />
  {{ checkedUniqueItemCodesRef }}
  <ItemCompareResultTable @download="handleDownload" />
</template>
<script>
import { defineComponent, reactive, toRefs, ref, provide, watch } from 'vue'
import { useRoute } from 'vue-router'

import { ITEM_URL } from 'src/api/item.js'
import { NDownLoad } from 'src/util/download'

import {
  ItemBreadcrumbOld,
  ItemBreadCrumb,
  ItemCompareResultTable
} from 'src/components/pages/item/'

import Ranking from 'src/pages/item/compare/Ranking.vue'
import Sales from 'src/pages/item/compare/Sales.vue'

export default defineComponent({
  name: 'ItemCompareIndex',
  components: {
    ItemBreadcrumbOld,
    ItemBreadCrumb,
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
      (newVal) => {
        console.log(newVal)
      }
    )
    // FIXME:
    // 古いパンくずリストを使うかどうか
    const isOld = true
    const currentBreadCrumb = ref([])
    return {
      checkedUniqueItemCodesRef,
      isOld,
      currentBreadCrumb,
      handleDownload,
      ...toRefs(state)
    }
  }
})
</script>
