<template>
  <div class="item">
    <Suspense>
      <ItemBreadCrumb :current-bread-crumb="currentBreadCrumb" />
      <template #fallback>
        <p style="margin: 0; padding: 26px 0">Loading...</p>
      </template>
    </Suspense>

    <Calculation
      :market="market"
      :syncLocal="true"
      @change="windowReload"
      classType="save-to-local-type"
    ></Calculation>
    <div class="b-flex">
      <a
        class="stat-tab stat-tab-active"
        @click.prevent="linkTo('itemListItem', $event)"
        :href="url1"
      >
        <span>
          <font-awesome-icon :icon="['fas', 'rectangle-list']" />
          {{ $t('$itemAll') }}
        </span>
      </a>
      <a
        v-if="catalogId * 1 > 0"
        class="stat-tab link"
        @click.prevent="linkTo('itemTrend', $event)"
        :href="url2"
      >
        <span>
          <font-awesome-icon :icon="['fas', 'chart-bar']" />
          {{ $t('$trendItem') }}
        </span>
      </a>
      <a
        v-if="catalogId > 0 && market !== 'amazon'"
        class="stat-tab link"
        @click.prevent="linkTo('itemTrack', $event)"
        :href="url3"
      >
        <span>
          <font-awesome-icon :icon="['fas', 'eye']" />
          {{ $t('$trackItem') }}
        </span>
      </a>
    </div>
    <div class="main-box">
      <Condition @search="search" @asin="asin" :key="pageKey" />
      <ResultTable
        v-if="market === 'rakuten' || market === 'yahoo'"
        ref="child"
      />
      <ResultTableAmazon v-else ref="child" />
    </div>
    
    <!-- PDFエクスポートボタン - 商品一覧タブのみ -->
    <div class="pdf-export-container">
      <PdfExportButton 
        target-selector=".main-box"
        :filename="`${market.charAt(0).toUpperCase() + market.slice(1)}_商品分析_商品一覧_${new Date().toISOString().split('T')[0].replace(/-/g, '')}`"
        :include-csv="true"
      />
    </div>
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
import ItemBreadCrumb from '@/components/pages/item/breadCrumb/ItemBreadCrumb.vue'
import Condition from '@/components/pages/item/itemList/Condition.vue'
import ResultTable from '@/components/pages/item/itemList/Table.vue'
import ResultTableAmazon from '@/components/pages/item/itemList/TableAmazon.vue'

export default defineComponent({
  components: {
    ItemBreadCrumb,
    Condition,
    PdfExportButton,
    ResultTable,
    ResultTableAmazon,
    Calculation
  },
  provides: [
    'showDialog',
    'showDialog2',
    'showDialog3',
    'compareItems',
    'refresh'
  ],
  setup() {
    const route = useRoute()
    const router = useRouter()
    const showDialogRef = ref(false)
    provide('showDialog', showDialogRef)
    const showDialog2Ref = ref(false)
    provide('showDialog2', showDialog2Ref)
    const showDialog3Ref = ref(false)
    provide('showDialog3', showDialog3Ref)
    const compareItemsRef = ref([])
    provide('compareItems', compareItemsRef)
    const refreshRef = ref(false)
    provide('refresh', refreshRef)
    const ngListRef = ref([])
    provide('ngList', ngListRef)
    const state = reactive({
      market: route.query?.Cpage || 'rakuten',
      catalogId: null,
      catalogTitle: history.state.catalogTitle
        ? history.state.catalogTitle
        : 'ALL',
      isTop: route.path.indexOf('itemList') > -1,
      url1: '',
      url2: '',
      url3: ''
    })
    const filterKeywordRef = ref(history.state?.catalogName)
    if (history.state.catalogId) {
      state.catalogId = history.state.catalogId
    } else if (route.query?.catalogId) {
      state.catalogId = route.query.catalogId
    } else {
      state.catalogId = 0
    }
    state.url1 = `${process.env.BASEURL}/v/item/itemList?Cpage=${state.market}&catalogId=${state.catalogId}`
    state.url2 = `${process.env.BASEURL}/v/item/trend?Cpage=${state.market}&catalogId=${state.catalogId}`
    state.url3 = `${process.env.BASEURL}/v/item/track?Cpage=${state.market}&catalogId=${state.catalogId}`
    const linkTo = (name, $event) => {
      if ($event.ctrlKey || $event.metaKey) {
        window.open(
          name === 'itemTrend'
            ? state.url2
            : name === 'itemTrack'
            ? state.url3
            : state.url1
        )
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
      (newVal) => {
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
    const search = (filterWord) => {
      child.value.fetchItemData('search', filterWord)
    }
    const asin = (filterWord) => {
      child.value.fetchItemData('asin', filterWord)
    }

    const currentBreadCrumb = ref([])
    if (state.market !== 'amazon') {
      currentBreadCrumb.value.push({ linkName: $t('$itemAll') })
    } else {
      currentBreadCrumb.value.push({ linkName: $t('$asinList') })
    }

    if (filterKeywordRef.value) {
      currentBreadCrumb.value.push({
        linkName: `「${filterKeywordRef.value}」で検索`
      })
    }

    const pageKey = ref(1)
    function windowReload() {
      if (state.market === 'rakuten' || state.market === 'yahoo') {
        search()
      } else {
        asin()
      }
      pageKey.value++
    }
    return {
      child,
      search,
      asin,
      ngListRef,
      currentBreadCrumb,
      linkTo,
      filterKeywordRef,
      ...toRefs(state),
      windowReload,
      pageKey
    }
  }
})
</script>

<style lang="scss" scoped>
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
  bottom: 560px;
  right: 20px;
  z-index: 1000;
}
</style>
