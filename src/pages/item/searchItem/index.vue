<template>
  <ItemBreadcrumbOld
    :catalogId="catalogId"
    :catalogTitle="catalogTitle"
    v-if="isOld"
  />
  <Suspense v-else>
    <ItemBreadCrumb :current-bread-crumb="currentBreadCrumb" />
    <template #fallback>
      <p style="padding: 0 26px">Loading...</p>
    </template>
  </Suspense>
  <div class="b-flex">
    <div class="tab2 link" @click="linkTo('catalogList')">
      <span>
        <q-icon name="fas fa-cubes"></q-icon>
        {{ $t('$allFolders') }}
      </span>
    </div>
    <div class="tab2 active2">
      <span>
        <q-icon name="fas fa-chart-line"></q-icon>
        {{ $t('$searchItem') }}
      </span>
    </div>
  </div>
  <div class="main-box item">
    <Condition v-if="market === 'rakuten' || market === 'yahoo'" />
    <ConditionAmazon v-else />
    <ResultTable
      v-if="market === 'rakuten' || market === 'yahoo'"
      :params="params"
    />
    <ResultTableAmazon v-else :params="params" />
  </div>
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
import { useRouter, useRoute } from 'vue-router'

import { ItemBreadcrumbOld, ItemBreadCrumb } from 'src/components/pages/item/'

import Condition from 'src/pages/item/searchItem/Condition'
import ConditionAmazon from 'src/pages/item/searchItem/ConditionAmazon'
import ResultTable from 'src/pages/item/searchItem/Table'
import ResultTableAmazon from 'src/pages/item/searchItem/TableAmazon'

export default defineComponent({
  name: 'SearchItem',
  components: {
    ItemBreadcrumbOld,
    ItemBreadCrumb,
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
    const router = useRouter()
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
    const linkTo = (name) => {
      router.push({
        name,
        state: { catalogTitle: state.catalogTitle, catalogId: state.catalogId },
        query: { Cpage: state.market, catalogId: state.catalogId }
      })
    }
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
    // FIXME:
    // 古いパンくずリストを使うかどうか
    const isOld = true
    const currentBreadCrumb = ref([])
    return {
      linkTo,
      isOld,
      currentBreadCrumb,
      ...toRefs(state)
    }
  }
})
</script>
<style scoped lang="scss">
.main-box {
  background: #fff;
  border: 1px solid transparent;
  box-shadow: 0 2px 3px rgb(0 0 0 / 15%);
  margin-bottom: 40px;
  padding: 0 20px 20px;
}

.tab2 {
  &.active2 {
    background: #fff;
  }

  &.link {
    background: transparent;

    &:hover {
      background: #fff;
    }
  }
}
</style>
