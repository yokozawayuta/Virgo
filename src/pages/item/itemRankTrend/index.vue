<template>
  <div class="item">
    <ItemBreadcrumbOld
      :catalogTitle="catalogTitle"
      :itemTitle="itemTitle"
      v-if="!form"
    />

    <Calculation
      :market="market"
      :syncLocal="true"
      classType="save-to-local-type"
      @change="windowReload"
    ></Calculation>
    <div class="b-flex">
      <a
        class="stat-tab stat-tab-active"
        :href="form ? url2 : url1"
        @click.prevent="linkTo('', $event)"
      >
        <span>
          <font-awesome-icon :icon="['fas', 'info-circle']" />
          {{ $t('$gotoItemDetail') }}
        </span>
      </a>
      <a
        class="stat-tab link"
        @click.prevent="
          form
            ? linkTo('shopItemDetailTrack', $event)
            : linkTo('itemTrackFromItemList', $event)
        "
        :href="form ? url4 : url3"
      >
        <span>
          <font-awesome-icon :icon="['fas', 'eye']" />
          {{ $t('$trackItem') }}
        </span>
      </a>
      <a
        v-if="isItemInAnyFolder"
        class="stat-tab link"
        @click.prevent="linkTo('itemKeywordAnalysis', $event)"
        :href="url5"
      >
        <span>
          <font-awesome-icon :icon="['fas', 'chart-line']" />
          {{ $t('$keywordTracking') }}
          <span class="new-badge">New!</span>
        </span>
      </a>
    </div>
    <div class="main-box item">
      <Monthly :parentState="stateRef" ref="monthRef" />
      <Daily :parentState="stateRef" ref="dayRef" />
    </div>
    
    <!-- PDFエクスポートボタン - 商品詳細タブのみ -->
    <div class="pdf-export-container">
      <PdfExportButton 
        target-selector=".main-box"
        :filename="`${market.charAt(0).toUpperCase() + market.slice(1)}_商品分析_商品詳細_${new Date().toISOString().split('T')[0].replace(/-/g, '')}`"
        :include-csv="true"
      />
    </div>
  </div>
</template>

<script>
import { defineComponent, toRefs, reactive, ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'

import { getItemInfo, getCatalogs, getItemList } from '@/api/item'
import Calculation from '@/components/Calculation'
import PdfExportButton from '@/components/PdfExportButton.vue'
import { ItemBreadcrumbOld } from '@/components/pages/item/'
import Daily from '@/components/pages/item/itemRankTrend/Daily.vue'
import Monthly from '@/components/pages/item/itemRankTrend/Monthly.vue'
import { filterParams } from '@/util'
import {
  buildKeywordAnalysisQuery,
  buildKeywordAnalysisUrl
} from '@/util/keywordAnalysisToken'

export default defineComponent({
  name: 'itemRankTrendIndex',
  components: {
    ItemBreadcrumbOld,
    Monthly,
    Daily,
    Calculation,
    PdfExportButton
  },
  props: ['isShop'],
  setup() {
    const route = useRoute()
    const router = useRouter()
    const state = reactive({
      catalogTitle: '',
      form: route.path.indexOf('/shop') > -1,
      market: route.query?.Cpage || 'rakuten',
      unique_item_codes: [],
      platform_shop_code: '',
      access_type: '',
      catalogId: '',
      itemTitle: 'Loading...',
      url1: '',
      url2: '',
      url3: '',
      url4: '',
      url5: '',
      isItemInAnyFolder: false
    })

    const checkEncoded = (code) => {
      const regex = /[@:]/
      if (regex.test(code)) {
        return code
      } else {
        return decodeURIComponent(code)
      }
    }

    const checkParams = async () => {
      const query = route.query
      if (query?.unique_item_code !== '') {
        state.unique_item_codes = [query.unique_item_code]
      }
      if (query?.platform_shop_code !== '') {
        state.platform_shop_code = query.platform_shop_code
        state.access_type = 'shop'
      } else {
        state.access_type = 'item'
      }
      if (query?.catalogId !== '' && query?.catalogId !== undefined) {
        state.catalogTitle = query?.catalogTitle
      }
      if (history.state?.catalogTitle !== '') {
        state.catalogTitle = history.state?.catalogTitle
      }
      if (
        query?.catalogId * 1 !== '' &&
        query?.catalogId !== undefined &&
        query?.catalogId * 1 !== 0 &&
        !state.catalogTitle
      ) {
        await getCatalogs({
          market: state.market || 'rakuten',
          catalog_id: query?.catalogId,
          need_count: 0
        }).then((res) => {
          state.catalogTitle = res.data?.data?.list?.[0]?.catalog_title
        })
      }

      if (query?.unique_item_code !== '' && query?.platform_shop_code === '') {
        const uic =
          state.platform_shop_code !== ''
            ? [query?.unique_item_code]
            : query?.unique_item_code

        const res = await getItemInfo({
          market: route.query?.Cpage || 'rakuten',
          unique_item_codes: [uic]
        })
        setItemTitle(res)
      } else if (query?.unique_item_code !== '') {
        const uic = checkEncoded(query.unique_item_code)
        const res = await getItemInfo({
          market: route.query?.Cpage || 'rakuten',
          unique_item_codes: [uic]
        })
        setItemTitle(res)
      }
    }
    const setItemTitle = (res) => {
      if (res.data.data.list[0]?.item_title) {
        state.itemTitle = res.data.data.list[0].item_title
      } else if (history.state?.itemTitle) {
        state.itemTitle = history.state.itemTitle
      } else {
        state.itemTitle = '(not set)'
      }
    }

    // Check if item is in any tracking folder
    const checkItemInFolders = async () => {
      try {
        const currentCode = route.query?.unique_item_code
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

    checkParams()
    checkItemInFolders()
    const stateRef = toRefs(state)
    state.url1 = `${process.env.BASEURL}/v/item/detail?Cpage=${
      state.market
    }&catalogId=${
      route.query?.catalogId || ''
    }&unique_item_code=${encodeURIComponent(route.query.unique_item_code)}`
    state.url2 = `${process.env.BASEURL}/v/shop/shopItemDetail?Cpage=${
      state.market
    }&platform_shop_code=${encodeURIComponent(
      route.query.platform_shop_code
    )}&unique_item_code=${encodeURIComponent(
      route.query.unique_item_code
    )}&item_code=${route.query.item_code}&from=shop&type_local=${
      route.query?.type_local || ''
    }`
    state.url3 = `${process.env.BASEURL}/v/item/trackFromDetail?Cpage=${
      state.market
    }&catalogId=${
      route.query?.catalogId || ''
    }&unique_item_codes=${encodeURIComponent(route.query.unique_item_code)}`
    state.url4 = `${process.env.BASEURL}/v/shop/shopItemDetailTrack?Cpage=${
      state.market
    }&unique_item_codes=${encodeURIComponent(
      route.query.unique_item_code
    )}&from=true&platform_shop_code=${encodeURIComponent(
      route.query.platform_shop_code
    )}&item_code=${route.query.item_code}&type_local=${
      route.query?.type_local || ''
    }`
    const keywordAnalysisPayload = {
      Cpage: state.market,
      catalogId: route.query?.catalogId || '',
      unique_item_code: route.query.unique_item_code,
      platform_shop_code: route.query?.platform_shop_code,
      item_code: route.query?.item_code,
      type_local: route.query?.type_local,
      catalogTitle: state.catalogTitle,
      tab: 'track'
    }
    state.url5 = buildKeywordAnalysisUrl(
      `${process.env.BASEURL}/v/item/keywordAnalysis`,
      keywordAnalysisPayload
    )
    const linkTo = (name, $event) => {
      if ($event.ctrlKey || $event.metaKey) {
        window.open(
          name === 'itemKeywordAnalysis'
            ? state.url5
            : name === 'shopItemDetailTrack'
            ? state.url4
            : name === 'itemTrackFromItemList'
            ? state.url3
            : state.form
            ? state.url2
            : state.url1
        )
      } else {
        if (name !== '') {
          if (name === 'itemKeywordAnalysis') {
            router.push({
              name,
              state: {},
              query: buildKeywordAnalysisQuery(keywordAnalysisPayload)
            })
            return
          }
          const uic = checkEncoded(route.query?.unique_item_code)
          router.push({
            name,
            state: {},
            query: filterParams({
              Cpage: state.market,
              catalogId: route.query.catalogId,
              unique_item_codes: uic,
              type: 'price',
              cid_path: '',
              from: state.form,
              platform_shop_code: state.platform_shop_code,
              item_code: route.query?.item_code,
              type_local: route.query?.type_local
            })
          })
        }
      }
    }

    const monthRef = ref(null)
    const dayRef = ref(null)
    function windowReload() {
      monthRef.value.fetchMonthlyData()
      dayRef.value.fetchDailyData()
    }
    return {
      stateRef,
      linkTo,
      checkParams,
      checkItemInFolders,
      ...toRefs(state),
      monthRef,
      dayRef,
      windowReload
    }
  }
})
</script>

<style lang="scss" scoped>
.main-box {
  background: #fff;
  border: 1px solid transparent;
  box-shadow: 0 2px 3px rgb(0 0 0 / 15%);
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

.pdf-export-container {
  position: fixed;
  top: 110px;
  right: 20px;
  z-index: 1000;
}
</style>
