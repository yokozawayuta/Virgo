<template>
  <Breadcrumb :catalogId="catalogId" :catalogName="catalogName" />
  <Condition />
  <ResultTable :params="params" :mixParams="mixParams" />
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
import Breadcrumb from '../component/Breadcrumb'
import Condition from './Condition'
import ResultTable from './Table'

export default defineComponent({
  name: 'SearchItem',
  components: {
    Breadcrumb,
    Condition,
    ResultTable
  },
  setup() {
    const route = useRoute()
    // provides
    const showDialogRef = ref(false)
    provide('showDialog', showDialogRef)
    const refreshRef = ref(false)
    provide('refresh', refreshRef)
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
    const paramRef = ref({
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
      // page: 1,
      // page_size: 20,
      dl_type: '' // ["xls", "csv"]
    })
    provide('searchParams', paramRef)
    const state = reactive({
      catalogId: history.state.catalogId ? history.state.catalogId : 0,
      catalogName: history.state.catalogName
        ? history.state.catalogName
        : 'ALL',
      params: {},
      mixParams: {}
    })
    watch(
      () => compareItemsRef.value.length,
      (newVal) => {
        localStorage.setItem('items', JSON.stringify(compareItemsRef.value))
      }
    )
    onMounted(() => {
      const status = JSON.parse(localStorage.getItem('items'))
      if (status.length > 0) {
        compareItemsRef.value = status
      }
    })
    return {
      paramRef,
      ...toRefs(state)
    }
  }
})
</script>

<style lang="scss" scoped></style>
