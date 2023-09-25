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
      <div class="b-flex stat-tab-content">
        <!-- <div
          v-for="item in tabList"
          :key="item.type"
          :class="[tab === item.type ? 'stat-tab-active' : '', 'stat-tab']"
          @click="switchTab(item)"
        >
          <font-awesome-icon :icon="item.icon" class="b-mr-5" />
          {{ item.name }}
          <Tooltip v-if="item.tooltip" :msg="item.msg"></Tooltip>
        </div> -->
        <a
          v-for="item in tabList"
          :key="item.type"
          @click.prevent="switchTab(item)"
          :class="[tab === item.type ? 'stat-tab-active' : '', 'stat-tab']"
          :href="item.href"
        >
          <font-awesome-icon :icon="item.icon" class="b-mr-5" />
          <a>{{ item.name }}</a>

          <Tooltip v-if="item.tooltip" :msg="item.msg"></Tooltip>
        </a>
      </div>
      <div class="tab-contents">
        <AnalysisItemList v-if="tab === '1'"></AnalysisItemList>
        <ShopAds v-if="tab === '2'" @addBreadCrumb="addBreadCrumb"></ShopAds>
        <ItemAds v-if="tab === '3'" @addBreadCrumb="addBreadCrumb"></ItemAds>
        <MarketTrack
          v-if="['4', '5', '7', '6', '8'].indexOf(tab) > -1"
        ></MarketTrack>
      </div>
    </div>
  </div>
</template>
<script>
import {
  reactive,
  toRefs,
  watch,
  provide,
  ref,
  onMounted,
  onUnmounted
} from 'vue'
import { useRoute } from 'vue-router'

import { $t } from 'boot/i18n.js'

import { getItemInfo } from 'src/api/item'
import { getShopTitle } from 'src/api/shop'
import router from 'src/router/index.js'
import { filterParams, getShopSession } from 'src/util/diff'

import AnalysisItemList from './AnalysisItemList.vue'
import ItemAds from './ItemAds/Index'
import MarketTrack from './marketTrack.vue'
import ShopAds from './shopAds/Index'
export default {
  components: { AnalysisItemList, MarketTrack, ShopAds, ItemAds },
  setup() {
    const route = useRoute()
    const state = reactive({
      market: route.query?.Cpage || 'rakuten',
      tab: route.query.name || 'itemList',
      date: route.query.date || '',
      dateStart: route.query.date_start || '',
      dateEnd: route.query.date_end || '',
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
        name: $t('$itemAdvertisement'),
        icon: ['fas', 'cubes'],
        path: 'analysisItemList',
        href: `${process.env.BASEURL}/v/marketing/ad/itemList?Cpage=${
          state.market
        }&platform_shop_code=${encodeURIComponent(
          state.platform_shop_code
        )}&date=${state.date}`
      },
      {
        type: '2',
        name: $t('$shop_tableName9'),
        icon: ['fas', 'calendar-days'],
        path: 'analysisShopAd',
        href: `${process.env.BASEURL}/v/marketing/ad/shopAdList?Cpage=${
          state.market
        }&platform_shop_code=${encodeURIComponent(
          state.platform_shop_code
        )}&date=${state.date}`
      },
      {
        type: '3',
        name: $t('$shop_item_ads'),
        icon: ['fas', 'list'],
        path: 'analysisItemAd',
        href: `${process.env.BASEURL}/v/marketing/ad/itemAdList?Cpage=${
          state.market
        }&platform_shop_code=${encodeURIComponent(
          state.platform_shop_code
        )}&date=${state.date}`
      },
      {
        type: '4',
        name: $t('$trackItem'),
        icon: ['fas', 'eye'],
        path: 'marketTrack',
        href: `${process.env.BASEURL}/v/marketing/ad/itemTrack?Cpage=${
          state.market
        }&platform_shop_code=${encodeURIComponent(
          state.platform_shop_code
        )}&date=${state.date}`
      }
    ]
    if (state.market === 'yahoo') {
      state.tabList.splice(7, 1)
    }
    const shopTitle = ref('')
    provide('shopTitle', shopTitle)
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
        if (route.path.indexOf('/ad/itemList') > -1) {
          state.tab = '1'
          state.breadCrumb.push({
            title: state.date + '  ' + $t('$itemAdvertisement')
          })
        } else if (route.path.indexOf('/ad/shopAdList') > -1) {
          state.tab = '2'
          state.breadCrumb.push({
            title: state.date + '  ' + $t('$shop_tableName9')
          })
        } else if (route.path.indexOf('/ad/itemAdList') > -1) {
          state.tab = '3'
          state.breadCrumb.push({
            title: state.date + '  ' + $t('$shop_item_ads')
          })
        } else if (route.path.indexOf('/ad/itemTrack') > -1) {
          state.tab = '4'
          state.breadCrumb.push({ title: state.date + '  ' + $t('$trackItem') })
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
        shopTitle.value = getShopSession(state.platform_shop_code)
        state.breadCrumb.splice(3, 0, {
          title: getShopSession(state.platform_shop_code),
          path: 'list'
        })
        state.breadCrumb.splice(4, 0, {
          title: $t('$advertisementAnalysis'),
          path: 'analysisItemList'
        })
        if (state.unique_item_code) {
          getItemDetail()
        }
      } else {
        getShopTitle(params).then((res) => {
          if (res.data.code === 20000) {
            shopTitle.value = res.data.data.shop_title
            state.breadCrumb.splice(3, 0, {
              title: res.data.data.shop_title,
              path: 'list'
            })
            state.breadCrumb.splice(4, 0, {
              title: $t('$advertisementAnalysis'),
              path: 'analysisItemList'
            })
            if (state.unique_item_code) {
              getItemDetail()
            }
          }
        })
      }
    }
    function getItemDetail() {
      const params = {
        market: state.market,
        unique_item_codes: [state.unique_item_code]
      }
      if (getShopSession(state.unique_item_code)) {
        state.breadCrumb.splice(5, 0, {
          title: getShopSession(state.unique_item_code)
        })
      } else {
        getItemInfo(params).then((res) => {
          if (res.data.code === 20000) {
            state.breadCrumb.splice(5, 0, {
              title: res.data.data.list[0].item_title
            })
          }
        })
      }
    }
    getShopInfo()
    function goToPath(path, code) {
      if (path === 'list') {
        router.push({
          name: 'marketingList',
          query: filterParams({
            Cpage: state.market,
            platform_shop_code: encodeURIComponent(state.platform_shop_code)
          })
        })
      } else if (path === 'analysisItemList') {
        router.push({
          name: 'analysis',
          query: filterParams({
            Cpage: state.market,
            date: state.date,
            platform_shop_code: encodeURIComponent(state.platform_shop_code)
          })
        })
      } else if (path === 'shopList') {
        router.push({ name: 'marketingList', query: { Cpage: state.market } })
      }
    }
    const keyDownKey = ref(false)
    const keyDown = (e) => {
      keyDownKey.value = e.keyCode
    }
    const keyDown1 = (e) => {
      keyDownKey.value = 0
    }
    onMounted(() => {
      window.addEventListener('keydown', keyDown)
      window.addEventListener('keyup', keyDown1)
    })
    onUnmounted(() => {
      window.removeEventListener('keydown', keyDown, false)
      window.removeEventListener('keyup', keyDown1, false)
    })
    function switchTab(item) {
      const isMac = /macintosh|mac os x/i.test(navigator.userAgent)
      if (
        (keyDownKey.value === 17 && !isMac) ||
        (keyDownKey.value === 43 && isMac)
      ) {
        window.open(item.href)
      } else {
        if (item.path === 'marketTrack') {
          router.push({
            name: 'marketTrack',
            query: filterParams({
              Cpage: state.market,
              platform_shop_code: encodeURIComponent(state.platform_shop_code),
              date: state.date,
              date_start: state.dateStart,
              date_end: state.dateEnd,
              type:
                item.type === '4'
                  ? 'title'
                  : item.type === '5'
                  ? 'price'
                  : item.type === '6'
                  ? 'point'
                  : item.type === '7'
                  ? 'rank'
                  : 'new_item'
            })
          })
        } else {
          router.push({
            name: item.path,
            query: filterParams({
              Cpage: state.market,
              platform_shop_code: encodeURIComponent(state.platform_shop_code),
              date: state.date,
              date_start: state.dateStart,
              date_end: state.dateEnd
            })
          })
        }
      }
    }

    function addBreadCrumb(label) {
      if (state.breadCrumb.length === 7) {
        state.breadCrumb.pop()
      }
      state.breadCrumb.push({ title: label })
    }
    return {
      ...toRefs(state),
      goToPath,
      switchTab,
      addBreadCrumb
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
</style>
