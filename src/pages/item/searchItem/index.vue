<template>
  <Breadcrumb :catalogId="catalogId" :catalogName="catalogName" />
  <Condition />
  <ResultTable :params="params" :mixParams="mixParams" />
</template>

<script>
import { defineComponent, reactive, toRefs, ref, provide } from 'vue'
import { useRouter } from 'vue-router'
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
    const refreshRef = ref(false)
    const router = useRouter()
    provide('refresh', refreshRef)
    const paramRef = ref({
      market: router.currentRoute.value.query?.Cpage || 'rakuten',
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
    return {
      paramRef,
      ...toRefs(state)
    }
  }
})
</script>

<style lang="scss" scoped></style>
