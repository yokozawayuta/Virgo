<template>
  <Breadcrumb :catalogId="catalogId" :catalogTitle="catalogTitle" />
  <Condition v-if="market === 'rakuten' || market === 'yahoo'" />
  <ConditionAmazon v-else />
  <ResultTable
    v-if="market === 'rakuten' || market === 'yahoo'"
    :params="params"
  />
  <ResultTableAmazon v-else :params="params" />
</template>

<script>
import {
  defineComponent,
  reactive,
  toRefs,
  ref,
  provide,
  watch,
  onMounted
} from 'vue'
import { useRoute } from 'vue-router'

import Breadcrumb from 'src/components/pages/item/ItemBreadcrumbOld'

import Condition from 'src/pages/item/searchItem/Condition'
import ConditionAmazon from 'src/pages/item/searchItem/ConditionAmazon'
import ResultTable from 'src/pages/item/searchItem/Table'
import ResultTableAmazon from 'src/pages/item/searchItem/TableAmazon'

export default defineComponent({
  name: 'SearchItem',
  components: {
    Breadcrumb,
    Condition,
    ConditionAmazon,
    ResultTable,
    ResultTableAmazon
  },
  provides: [
    'showDialog',
    'checkedName',
    'uniqueItemCodes',
    'selectedCatalogId',
    'formSize',
    'compareItems'
  ],
  setup() {
    const route = useRoute()
    // provides
    const showDialogRef = ref(false)
    provide('showDialog', showDialogRef)
    const checkedNameRef = ref([])
    provide('checkedName', checkedNameRef)
    const uniqueItemCodesRef = ref([])
    provide('uniqueItemCodes', uniqueItemCodesRef)
    const selectedCatalogIdRef = ref([])
    provide('selectedCatalogId', selectedCatalogIdRef)
    const formSizeRef = ref([])
    provide('formSize', formSizeRef)
    const compareItemsRef = ref([])
    provide('compareItems', compareItemsRef)
    const searchParamsRef = ref({
      market: route.query?.Cpage || 'rakuten',
      cid_path: '',
      shop_keyword_like: '',
      shop_keyword_cut: '',
      item_keyword_like: '',
      item_keyword_cut: '',
      price_start: null,
      price_end: null,
      last_30_sales_start: null,
      last_30_sales_end: null,
      review_num_start: null,
      review_num_end: null,
      tag_keyword_like: '',
      has_inventory: null, // [0,1]
      has_ads: null, // [0,1]
      jan: '',
      sort_type: 'last_30_sales',
      order_type: 'desc', // asc
      dl_type: '' // ["xls", "csv"]
    })
    provide('searchParams', searchParamsRef)
    const state = reactive({
      market: route.query?.Cpage || 'rakuten',
      catalogId: history.state.catalogId ? history.state.catalogId : 0,
      catalogTitle: history.state.catalogName
        ? history.state.catalogName
        : 'ALL',
      params: {}
    })

    watch(
      () => compareItemsRef.value.length,
      () => {
        localStorage.setItem(
          'item-compareItems',
          JSON.stringify(compareItemsRef.value)
        )
      }
    )
    onMounted(() => {
      const status = JSON.parse(
        localStorage.getItem('item-compareItems') || '[]'
      )
      if (status.length) {
        compareItemsRef.value = status
      }
    })
    return {
      ...toRefs(state)
    }
  }
})
</script>
