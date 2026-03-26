<template>
  <Suspense v-if="!state.from">
    <item-bread-crumb :current-bread-crumb="currentBreadCrumb" />

    <template #fallback>
      <p style="margin: 0; padding: 26px 0">Loading...</p>
    </template>
  </Suspense>
  <div class="b-flex">
    <a
      class="stat-tab link"
      @click.prevent="linkTo('itemRankTrend', $event)"
      :href="state.from ? state.url2 : state.url1"
    >
      <span>
        <font-awesome-icon :icon="['fas', 'info-circle']" />
        {{ $t('$gotoItemDetail') }}
      </span>
    </a>
    <a
      class="stat-tab stat-tab-active"
      @click.prevent="linkTo('', $event)"
      :href="state.from ? state.url4 : state.url3"
    >
      <span>
        <font-awesome-icon :icon="['fas', 'eye']" />
        {{ $t('$trackItem') }}
      </span>
    </a>
    <a
      v-if="state.isItemInAnyFolder"
      class="stat-tab link"
      @click.prevent="linkTo('itemKeywordAnalysis', $event)"
      :href="state.url5"
    >
      <span>
        <font-awesome-icon :icon="['fas', 'chart-line']" />
        キーワード追跡
        <span class="new-badge">New!</span>
      </span>
    </a>
  </div>
  <item-list-tab :selected-tab="selectedTab">
    <item-track-search @change-bread-crumb="changeBreadCrumb" />
  </item-list-tab>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter, useRoute } from 'vue-router'

import { getCatalogs, getItemList } from '@/api/item'
import { $t } from '@/boot/i18n'
import ItemBreadCrumb from '@/components/pages/item/breadCrumb/ItemBreadCrumb.vue'
import ItemListTab from '@/components/pages/item/tab/ItemListTab.vue'
import ItemTrackSearch from '@/components/pages/item/trackFromItemList/Search.vue'
import { filterParams } from '@/util/diff'
import {
  buildKeywordAnalysisQuery,
  buildKeywordAnalysisUrl
} from '@/util/keywordAnalysisToken'

const selectedTab = ''
const currentBreadCrumb = ref([])

const route = useRoute()
const router = useRouter()

const changeBreadCrumb = (value) => {
  value.unshift({
    linkName: $t('$gotoItemInCatalog'),
    routerParam: {
      path: '',
      name: 'itemListItem',
      query: filterParams({
        Cpage: route.query?.Cpage || 'rakuten',
        catalogId: route.query.catalogId
      })
    }
  })
  currentBreadCrumb.value = value
}
const state = reactive({
  from: route.path.indexOf('/shop') > -1,
  catalogTitle: '',
  market: route.query?.Cpage || 'rakuten',
  unique_item_codes: [],
  platform_shop_code: '',
  access_type: '',
  catalogId: '',
  url1: '',
  url2: '',
  url3: '',
  url4: '',
  url5: '',
  isItemInAnyFolder: false
})
const checkParams = async () => {
  const query = route.query
  const codeSingle = query?.unique_item_code
  const codesMulti = query?.unique_item_codes
  if (codesMulti && codesMulti !== '') {
    state.unique_item_codes = Array.isArray(codesMulti) ? codesMulti : [codesMulti]
  } else if (codeSingle && codeSingle !== '') {
    state.unique_item_codes = [codeSingle]
  }
  if (query?.catalogId !== '' && query?.catalogId !== undefined) {
    state.catalogTitle = query?.catalogTitle
  }
  if (query?.platform_shop_code !== '') {
    state.platform_shop_code = decodeURIComponent(query.platform_shop_code)
    state.access_type = 'shop'
  }
}
checkParams()
state.url1 = `${process.env.BASEURL}/v/item/detail?Cpage=${
  state.market
}&catalogId=${
  route.query.catalogId || ''
}&unique_item_code=${encodeURIComponent(route.query.unique_item_codes)}`
state.url2 = `${process.env.BASEURL}/v/shop/shopItemDetail?Cpage=${
  state.market
}&platform_shop_code=${encodeURIComponent(
  route.query.platform_shop_code
)}&unique_item_code=${encodeURIComponent(
  route.query.unique_item_codes
)}&item_code=${route.query.item_code}&from=shop`
state.url3 = `${process.env.BASEURL}/v/item/trackFromDetail?Cpage=${
  state.market
}&catalogId=${
  route.query.catalogId || ''
}&unique_item_codes=${encodeURIComponent(route.query.unique_item_codes)}`
state.url4 = `${process.env.BASEURL}/v/shop/shopItemDetailTrack?Cpage=${
  state.market
}&unique_item_codes=${encodeURIComponent(route.query.unique_item_codes)}&
    from=true&platform_shop_code=${encodeURIComponent(
      route.query.platform_shop_code
    )}&item_code=${route.query.item_code}`
const keywordAnalysisItemCode = Array.isArray(route.query.unique_item_codes)
  ? route.query.unique_item_codes[0]
  : route.query.unique_item_codes || route.query.unique_item_code
const getKeywordAnalysisPayload = () => ({
  Cpage: state.market,
  catalogId: route.query.catalogId || '',
  unique_item_code: state.unique_item_codes[0] || keywordAnalysisItemCode,
  platform_shop_code: route.query?.platform_shop_code,
  item_code: route.query?.item_code,
  type_local: route.query?.type_local,
  catalogTitle: state.catalogTitle,
  tab: 'track'
})
state.url5 = buildKeywordAnalysisUrl(
  `${process.env.BASEURL}/v/item/keywordAnalysis`,
  getKeywordAnalysisPayload()
)
const linkTo = (name, $event) => {
  if ($event.ctrlKey || $event.metaKey) {
    let URL = ''
    if (name === 'itemKeywordAnalysis') {
      URL = state.url5
    } else if (name && state.from) {
      URL = state.url2
    } else if (name && !state.from) {
      URL = state.url1
    } else if (!name && state.from) {
      URL = state.url4
    } else {
      URL = state.url3
    }
    window.open(URL)
  } else {
    if (name !== '') {
      if (route.path.indexOf('/shop') > -1 && name === 'itemRankTrend') {
        router.push({
          name: 'shopItemDetail',
          query: {
            Cpage: state.market,
            unique_item_code: route.query?.unique_item_codes,
            platform_shop_code: route.query?.platform_shop_code,
            type_local: route.query?.type_local,
            item_code: route.query.item_code
          }
        })
        return
      }
      // normalize unique_item_codes from either unique_item_codes or unique_item_code
      const currentCode =
        route.query.unique_item_codes || route.query.unique_item_code
      if (state.unique_item_codes[0] === undefined) {
        state.unique_item_codes[0] = Array.isArray(currentCode)
          ? currentCode[0]
          : currentCode
      }
      if (!state.unique_item_codes[0] || state.unique_item_codes[0]?.length < 3) {
        state.unique_item_codes[0] = currentCode
      }
      if (name === 'itemKeywordAnalysis') {
        router.push({
          name,
          state: {},
          query: buildKeywordAnalysisQuery(getKeywordAnalysisPayload())
        })
        return
      }
      router.push({
        name,
        state: {},
        query: {
          Cpage: state.market,
          catalogId: route.query.catalogId,
          unique_item_code: state.unique_item_codes[0],
          platform_shop_code: route.query?.platform_shop_code
        }
      })
    }
  }
}

// Check if item is in any tracking folder
const checkItemInFolders = async () => {
  try {
    const currentCode = route.query?.unique_item_codes || route.query?.unique_item_code
    if (!currentCode) return

    // Get all folders
    const foldersRes = await getCatalogs({
      market: state.market || 'rakuten',
      need_count: 0
    })
    const folders = foldersRes?.data?.data?.list || []

    // Check each folder for this item
    for (const folder of folders) {
      const itemsRes = await getItemList({
        market: state.market || 'rakuten',
        catalog_id: folder.catalog_id,
        page: 1,
        page_size: 1000
      })
      const items = itemsRes?.data?.data?.list || []
      const decodedCode = decodeURIComponent(currentCode)
      if (items.some(item => item.unique_item_code === decodedCode)) {
        state.isItemInAnyFolder = true
        return
      }
    }
  } catch (e) {
    console.error('[ERROR] Failed to check item in folders:', e)
  }
}
checkItemInFolders()

defineExpose(['selectedTab', 'currentBreadCrumb', 'linkTo', 'checkParams', 'checkItemInFolders'])
</script>
<style lang="scss" scoped>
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

:deep(.tab-contents) {
  .main {
    margin-left: 0;
    margin-right: 0;
  }
}
</style>
