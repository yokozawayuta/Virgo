<template>
  <ItemBreadcrumbOld :catalogId="catalogId" :catalogTitle="catalogTitle" />
  <Calculation
    :market="market"
    :syncLocal="true"
    @change="windowReload"
    classType="save-to-local-type"
  ></Calculation>
  <div class="b-flex">
    <a
      class="stat-tab link"
      @click.prevent="linkTo('catalogList', $event)"
      :href="url1"
    >
      <span>
        <q-icon name="fas fa-folder"></q-icon>
        {{ $t('$allFolders') }}
      </span>
    </a>
    <a
      class="stat-tab stat-tab-active"
      @click.prevent="linkTo('searchItem', $event)"
      :href="url2"
    >
      <span>
        <q-icon name="fas fa-search"></q-icon>
        {{ $t('$searchItem') }}
      </span>
    </a>
    <a
      class="stat-tab link"
      @click.prevent="linkTo('searchKeyword', $event)"
      :href="url3"
    >
      <span>
        <q-icon name="fas fa-search"></q-icon>
        {{ $t('$searchKeyword') }}
        <span class="new-badge">New!</span>
      </span>
    </a>
  </div>
  <div class="main-box item">
    <Condition
      v-if="market === 'rakuten' || market === 'yahoo'"
      @search="search"
      ref="conditionRef"
    />
    <ConditionAmazon
      v-else
      @searchAmazon="searchAmazon"
      ref="amazonConditionRef"
    />
    <ResultTable
      v-if="market === 'rakuten' || market === 'yahoo'"
      :params="params"
      ref="child"
    />
    <ResultTableAmazon v-else :params="params" ref="childAmazon" />
  </div>
  
  <!-- PDFエクスポートボタン - 商品検索タブのみ -->
  <div class="pdf-export-container">
    <PdfExportButton 
      target-selector=".main-box"
      :filename="`${market.charAt(0).toUpperCase() + market.slice(1)}_商品分析_商品検索_${new Date().toISOString().split('T')[0].replace(/-/g, '')}`"
      :include-csv="true"
    />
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

import { $t } from '@/boot/i18n'
import Calculation from '@/components/Calculation'
import PdfExportButton from '@/components/PdfExportButton.vue'
import { ItemBreadcrumbOld } from '@/components/pages/item/'
import Condition from '@/components/pages/item/searchItem/Condition.vue'
import ConditionAmazon from '@/components/pages/item/searchItem/ConditionAmazon.vue'
import ResultTable from '@/components/pages/item/searchItem/Table.vue'
import ResultTableAmazon from '@/components/pages/item/searchItem/TableAmazon.vue'

export default defineComponent({
  name: 'SearchItem',
  components: {
    ItemBreadcrumbOld,
    Condition,
    ConditionAmazon,
    ResultTable,
    ResultTableAmazon,
    Calculation,
    PdfExportButton
  },
  provides: [
    'showDialog',
    'checkedName',
    'uniqueItemCodes',
    'selectedCatalogId',
    'formSize',
    'compareItems'
  ],
  setup(prop, { emit }) {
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
      params: {},
      url1: '',
      url2: '',
      url3: ''
    })
    state.url1 = `${process.env.BASEURL}/v/item/catalogList?Cpage=${
      state.market
    }&catalogName=${state.catalogTitle === 'ALL' ? '' : state.catalogTitle}`
    state.url2 = `${process.env.BASEURL}/v/item/search?Cpage=${state.market}&catalogId=0`
    state.url3 = `${process.env.BASEURL}/v/item/searchKeyword?Cpage=${state.market}&catalogId=0`
    const linkTo = (name, $event) => {
      if ($event.ctrlKey || $event.metaKey) {
        window.open(name === 'searchItem' ? state.url2 : state.url1)
      } else {
        router.push({
          name,
          state: {
            catalogTitle: state.catalogTitle,
            catalogId: state.catalogId
          },
          query: { Cpage: state.market, catalogId: state.catalogId }
        })
      }
    }

    watch(
      () => compareItemsRef.value.length,
      () => {
        localStorage.setItem(
          state.market + 'CompareItems',
          JSON.stringify(compareItemsRef.value)
        )
      }
    )

    onMounted(() => {
      const status = JSON.parse(
        localStorage.getItem(state.market + 'CompareItems') || '[]'
      )
      if (status.length) {
        compareItemsRef.value = status
      }
      if (route.query.Cpage === 'amazon') {
        document.title = $t('$asinAnalysis') + '- Nint'
      }
    })

    const child = ref(null)
    const search = () => {
      child.value.fetchItemData('search', searchParamsRef.value)
    }
    const childAmazon = ref(null)
    const searchAmazon = () => {
      childAmazon.value.fetchItemData('search', searchParamsRef.value)
    }

    const conditionRef = ref(null)
    const amazonConditionRef = ref(null)
    function windowReload() {
      if (state.market === 'rakuten' || state.market === 'yahoo') {
        conditionRef.value.submitForm()
      } else {
        amazonConditionRef.value.submitForm()
      }
    }
    return {
      child,
      search,
      childAmazon,
      searchAmazon,
      linkTo,
      ...toRefs(state),
      windowReload,
      conditionRef,
      amazonConditionRef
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
  padding: 20px;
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

.pdf-export-container {
  position: fixed;
  top: 110px;
  right: 20px;
  z-index: 1000;
}

.new-badge {
  display: inline-block;
  background-color: #f56c6c;
  color: #fff;
  font-size: 10px;
  font-weight: bold;
  padding: 2px 6px;
  border-radius: 3px;
  margin-left: 6px;
  vertical-align: middle;
  line-height: 1.2;
}
</style>
