<template>
  <div class="shop-content">
    <div>
      <div class="shop-breadCrumb">
        <template v-for="(item, index) in breadCrumb" :key="index">
          <span class="split" v-if="index !== 0">></span>
          <span
            :class="item.path ? 'shop-hover-underline' : ''"
            @click="item.path ? goToPath(item.path) : ''"
          >
            {{ item.title }}
          </span>
        </template>
      </div>
      <Calculation
        :market="market"
        :syncLocal="true"
        classType="save-to-local-type"
        @change="itemListSearch"
        v-if="tab !== '3'"
      ></Calculation>
      <div class="b-flex stat-tab-content">
        <a
          v-for="item in tabList"
          :key="item.type"
          @click.prevent="switchTab(item, $event)"
          :class="[tab === item.type ? 'stat-tab-active' : '', 'stat-tab']"
          :href="item.href"
        >
          <font-awesome-icon :icon="item.icon" class="b-mr-5" />
          <a>{{ item.name }}</a>

          <Tooltip v-if="item.tooltip" :msg="item.msg"></Tooltip>
        </a>
      </div>
      <div class="tab-contents">
        <ItemList v-if="tab === '1'" ref="itemListRef"></ItemList>
        <ShopTrend v-if="tab === '2'" ref="shopTrendRef"></ShopTrend>
        <ShopTrack
          v-if="tab === '3'"
          @changeBreadCrumb="changeBreadCrumb"
        ></ShopTrack>
        <ShopDetail v-if="tab === '4'" ref="shopDetailRef"></ShopDetail>
        <SalesTotal v-if="tab === '5'" ref="salesTotalRef"></SalesTotal>
        <CategoryAnalysis
          v-if="tab === '6'"
          ref="categoryAnalysisRef"
        ></CategoryAnalysis>
        <TopItemList v-if="tab === '7'" ref="topItemRef"></TopItemList>
        <ShopAds v-if="tab === '8'" ref="shopAdsRef"></ShopAds>
      </div>
    </div>
    
    <!-- PDFエクスポートボタン - 商品一覧タブのみ -->
    <div v-if="tab === '1'" class="pdf-export-container">
      <PdfExportButton 
        target-selector=".shop-content"
        :filename="`${market.charAt(0).toUpperCase() + market.slice(1)}_ショップ分析_商品一覧_${new Date().toISOString().split('T')[0].replace(/-/g, '')}`"
        :include-csv="true"
      />
    </div>
  </div>
</template>
<script>
import { reactive, toRefs, watch, ref } from 'vue'
import { useRoute } from 'vue-router'

import ItemList from './ItemList.vue'
import SalesTotal from './SalesTotal.vue'
import ShopAds from './ShopAds'
import ShopDetail from './ShopDetail'
import TopItemList from './TopItemList.vue'
import CategoryAnalysis from './categoryAnalysis/Index'
import ShopTrack from './shopTrack.vue'
import ShopTrend from './shopTrend/Index'

import { getItemInfo } from '@/api/item'
import { getShopDetail, getShopTitle } from '@/api/shop'
import { $t } from '@/boot/i18n.js'
import Calculation from '@/components/Calculation'
import PdfExportButton from '@/components/PdfExportButton.vue'
import router from '@/router/index.js'
import store from '@/store/index.js'
import { filterParams, getShopSession } from '@/util/diff'

export default {
  components: {
    ItemList,
    ShopTrack,
    SalesTotal,
    TopItemList,
    ShopTrend,
    ShopAds,
    ShopDetail,
    CategoryAnalysis,
    Calculation,
    PdfExportButton
  },
  setup() {
    const marketingInvisibleAuth = {
      rakuten: 'RakutenMarketingController',
      yahoo: 'YahooMarketingController',
      amazon: 'AmazonMarketingController'
    }
    const route = useRoute()
    const state = reactive({
      market: route.query?.Cpage || 'rakuten',
      shopName: '',
      tab: route.query.name || 'itemList',
      platform_shop_code: route.query.platform_shop_code
        ? decodeURIComponent(route.query.platform_shop_code)
        : '',
      unique_item_code: route.query.unique_item_code
        ? decodeURIComponent(route.query.unique_item_code)
        : '',
      shopId: '',
      breadCrumb: [],
      type: '1',
      tabList: []
    })
    state.tabList = [
      {
        type: '1',
        name: $t('$itemAll'),
        icon: ['fas', 'cart-shopping'],
        path: 'itemList',
        href: `${process.env.BASEURL}/v/shop/itemList?Cpage=${
          state.market
        }&platform_shop_code=${encodeURIComponent(state.platform_shop_code)}`
      },
      {
        type: '2',
        name: $t('$ShopSituation'),
        icon: ['fas', 'chart-line'],
        path: 'trend',
        href: `${process.env.BASEURL}/v/shop/trend?Cpage=${
          state.market
        }&platform_shop_code=${encodeURIComponent(state.platform_shop_code)}`
      },
      {
        type: '3',
        name: $t('$shopAdd'),
        icon: ['fas', 'eye'],
        path: 'shopTrack',
        href: `${process.env.BASEURL}/v/shop/shopTrack?Cpage=${
          state.market
        }&platform_shop_code=${encodeURIComponent(state.platform_shop_code)}`
      },
      {
        type: '4',
        name: $t('$shopDetail'),
        icon: ['fas', 'store'],
        path: 'shopDetail',
        href: `${process.env.BASEURL}/v/shop/detail?Cpage=${
          state.market
        }&platform_shop_code=${encodeURIComponent(state.platform_shop_code)}`
      },
      {
        type: '5',
        name: $t('$structuralAnalysis'),
        icon: ['fas', 'bars'],
        path: 'salesTotal',
        href: `${process.env.BASEURL}/v/shop/salesTotal?Cpage=${
          state.market
        }&platform_shop_code=${encodeURIComponent(state.platform_shop_code)}`
      },
      {
        type: '6',
        name: $t('$categoryAnalysis'),
        icon: ['fas', 'chart-pie'],
        path: 'category',
        href: `${process.env.BASEURL}/v/shop/category?Cpage=${
          state.market
        }&platform_shop_code=${encodeURIComponent(state.platform_shop_code)}`
      },
      {
        type: '7',
        name: $t('$itemAdvertisement'),
        icon: ['fas', 'cubes'],
        path: 'topItemList',
        href: `${process.env.BASEURL}/v/marketing/itemList?Cpage=${
          state.market
        }&platform_shop_code=${encodeURIComponent(state.platform_shop_code)}`
      },
      {
        type: '8',
        name: $t('$advertisementAnalysis'),
        icon: ['fas', 'calendar-days'],
        path: 'analysis',
        href: `${process.env.BASEURL}/v/marketing/adAnalysis?Cpage=${
          state.market
        }&platform_shop_code=${encodeURIComponent(state.platform_shop_code)}`
      }
    ]
    if (
      !getAllAuth(marketingInvisibleAuth[state.market]) ||
      state.market === 'amazon'
    ) {
      state.tabList.splice(6, 2)
    }
    if (state.market === 'amazon') {
      state.tabList.splice(2, 1)
      state.tabList.splice(5, 2)
    }
    watch(
      () => route.path,
      (newVal, oldval) => {
        state.breadCrumb = []
        state.breadCrumb.push(
          {
            title: state.market.replace(
              state.market[0],
              state.market[0].toUpperCase()
            )
          },
          { title: $t('$shopAnalysis') },
          { title: $t('$shop_all'), path: 'shopList' }
        )
        if (route.path.indexOf('/shop/itemList') > -1) {
          state.tab = '1'
          state.breadCrumb.push({ title: $t('$itemAll') })
        } else if (route.path.indexOf('/trend') > -1) {
          state.tab = '2'
          state.breadCrumb.push({ title: $t('$ShopSituation') })
        } else if (route.path.indexOf('/shopTrack') > -1) {
          state.breadCrumb.push({ title: $t('$shopAdd') })
          state.tab = '3'
          if (route.query?.type === 'title') {
            state.breadCrumb.push({ title: $t('$shop_change_name') })
          } else if (route.query?.type === 'rank') {
            state.breadCrumb.push({ title: $t('$shop_rank') })
          } else if (route.query?.type === 'new_item') {
            state.breadCrumb.push({ title: $t('$shop_new_item') })
          } else {
            state.breadCrumb.push({ title: $t('$price2') })
          }
        } else if (route.path.indexOf('/detail') > -1) {
          state.tab = '4'
          state.breadCrumb.push({ title: $t('$shopDetail') })
        } else if (route.path.indexOf('/salesTotal') > -1) {
          state.tab = '5'
          state.breadCrumb.push({ title: $t('$structuralAnalysis') })
        } else if (route.path.indexOf('/category') > -1) {
          state.tab = '6'
          state.breadCrumb.push({ title: $t('$categoryAnalysis') })
        } else if (route.path.indexOf('/marketing/itemList') > -1) {
          if (!getAllAuth(marketingInvisibleAuth[state.market])) {
            store.commit('example/setErrorNoAuth')
          }
          state.tab = '7'
          state.breadCrumb.push({ title: $t('$itemAdvertisement') })
        } else if (route.path.indexOf('/marketing/adAnalysis') > -1) {
          if (!getAllAuth(marketingInvisibleAuth[state.market])) {
            store.commit('example/setErrorNoAuth')
          }
          state.tab = '8'
          state.breadCrumb.push({ title: $t('$advertisementAnalysis') })
        } else {
          state.tab = '2'
          state.breadCrumb.push({ title: $t('$ShopSituation') })
        }
      },
      {
        deep: true,
        immediate: true
      }
    )
    function getShopInfo() {
      const params = {
        market: state.market,
        platform_shop_code: state.platform_shop_code
      }
      if (getShopSession(state.platform_shop_code)) {
        state.breadCrumb.splice(3, 0, {
          title: getShopSession(state.platform_shop_code),
          path: 'list'
        })
        if (state.unique_item_code) {
          getItemDetail()
        }
      } else {
        if (state.tab > 6) {
          getShopTitle(params).then((res) => {
            if (res.data.code === 20000) {
              state.breadCrumb.splice(3, 0, {
                title: res.data.data.shop_title,
                path: 'list'
              })
              if (state.unique_item_code) {
                getItemDetail()
              }
            }
          })
        } else {
          getShopDetail(params).then((res) => {
            if (res.data.code === 20000) {
              state.breadCrumb.splice(3, 0, {
                title: res.data.data.shop_title,
                path: 'list'
              })
              if (state.unique_item_code) {
                getItemDetail()
              }
            }
          })
        }
      }
    }
    function getItemDetail() {
      const params = {
        market: state.market,
        unique_item_codes: [state.unique_item_code]
      }
      if (getShopSession(state.unique_item_code)) {
        state.breadCrumb[4] = {
          title: $t('$shopAdd'),
          path: 'shopTrack'
        }
        state.breadCrumb.splice(5, 0, {
          title: getShopSession(state.unique_item_code)
        })
      } else {
        getItemInfo(params).then((res) => {
          if (res.data.code === 20000) {
            state.breadCrumb[4] = {
              title: $t('$shopAdd'),
              path: 'shopTrack'
            }
            state.breadCrumb.splice(5, 0, {
              title: res.data.data.list[0].item_title
            })
          }
        })
      }
    }
    getShopInfo()
    function goToPath(type, code) {
      if (type === 'shopTrack') {
        router.push({
          name: 'shopTrack',
          query: filterParams({
            Cpage: state.market,
            platform_shop_code: encodeURIComponent(state.platform_shop_code)
          })
        })
      } else if (type === 'list') {
        if (state.tab * 1 > 6) {
          router.push({
            name: 'marketingList',
            query: filterParams({
              Cpage: state.market,
              platform_shop_code: encodeURIComponent(state.platform_shop_code)
            })
          })
        } else {
          router.push({
            name: 'shopList',
            query: {
              Cpage: state.market,
              platform_shop_code: encodeURIComponent(state.platform_shop_code)
            }
          })
        }
      } else {
        router.push({ name: 'shopList', query: { Cpage: state.market } })
      }
    }
    function switchTab(item, $event) {
      if ($event.ctrlKey || $event.metaKey) {
        window.open(item.href)
      } else {
        router.push({
          name: item.path,
          query: filterParams({
            Cpage: state.market,
            platform_shop_code: encodeURIComponent(state.platform_shop_code)
          })
        })
      }
    }
    function getAllAuth(auth) {
      return store.getters['example/getAllAuth'](auth)
    }
    function changeBreadCrumb(type, title) {
      if (type === 3) {
        state.breadCrumb[5].title = title
        state.breadCrumb.length = 6
      }
    }

    const itemListRef = ref(null)
    const shopTrendRef = ref(null)
    const salesTotalRef = ref(null)
    const categoryAnalysisRef = ref(null)
    const topItemRef = ref(null)
    const shopAdsRef = ref(null)
    const shopDetailRef = ref(null)
    function itemListSearch() {
      if (state.tab === '1') {
        itemListRef.value.submit()
      } else if (state.tab === '2') {
        shopTrendRef.value.initData()
      } else if (state.tab === '4') {
        shopDetailRef.value.initData()
      } else if (state.tab === '5') {
        salesTotalRef.value.getData()
      } else if (state.tab === '6') {
        categoryAnalysisRef.value.clickSearch()
      } else if (state.tab === '7') {
        topItemRef.value.submit()
      } else if (state.tab === '8') {
        shopAdsRef.value.submitForm()
      }
    }
    return {
      ...toRefs(state),
      goToPath,
      switchTab,
      changeBreadCrumb,
      itemListRef,
      itemListSearch,
      shopTrendRef,
      salesTotalRef,
      categoryAnalysisRef,
      topItemRef,
      shopAdsRef,
      shopDetailRef
    }
  }
}
</script>
<style lang="scss" scoped>
.content {
  background: #fff;
  border: 1px solid #ccc;
  min-height: 500px;
  padding: 20px;
}

.mainBox {
  background: white;
  border: 1px solid transparent;
  box-shadow: 0 2px 3px rgb(0 0 0 / 15%);
  padding: 20px 10px 60px;
}

.pdf-export-container {
  position: fixed;
  bottom: 560px;
  right: 20px;
  z-index: 1000;
}
</style>
