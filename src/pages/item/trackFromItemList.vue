<template>
  <BannerLayout>
    <Suspense v-if="!state.from">
      <item-bread-crumb :current-bread-crumb="currentBreadCrumb" />

      <template #fallback>
        <p style="margin: 0; padding: 26px 0">Loading...</p>
      </template>
    </Suspense>
  </BannerLayout>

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
  </div>
  <item-list-tab :selected-tab="selectedTab">
    <item-track-search @change-bread-crumb="changeBreadCrumb" />
  </item-list-tab>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter, useRoute } from 'vue-router'

import { $t } from '@/boot/i18n'
import ItemBreadCrumb from '@/components/pages/item/breadCrumb/ItemBreadCrumb.vue'
import ItemListTab from '@/components/pages/item/tab/ItemListTab.vue'
import ItemTrackSearch from '@/components/pages/item/trackFromItemList/Search.vue'
import BannerLayout from '@/layouts/BannerLayout.vue'
import { filterParams } from '@/util/diff'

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
  url4: ''
})
const checkParams = async () => {
  const query = route.query
  if (query?.unique_item_code !== '') {
    state.unique_item_codes = [query?.unique_item_code]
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
const linkTo = (name, $event) => {
  if ($event.ctrlKey || $event.metaKey) {
    let URL = ''
    if (name && state.from) {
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
      if (route.path.indexOf('/shop') > -1) {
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
      // first aid
      if (state.unique_item_codes[0] === undefined) {
        state.unique_item_codes[0] = route.query.unique_item_codes[0]
      }
      if (state.unique_item_codes[0]?.length < 3) {
        state.unique_item_codes[0] = route.query.unique_item_codes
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

defineExpose(['selectedTab', 'currentBreadCrumb', 'linkTo', 'checkParams'])
</script>
<style lang="scss" scoped>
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
