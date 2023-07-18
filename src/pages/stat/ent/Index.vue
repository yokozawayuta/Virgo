<template>
  <div class="main-content">
    <div class="left-content">
      <p class="category-search">
        <i class="fa fa-fw fa-search"></i>
        {{ $t('$stat_show_category') }}
      </p>
      <LeftCondition
        ref="conditionRef"
        type="ent"
        :market="market"
        v-model="condition"
        @search="searchData"
        @changeBreadcrumb="changeBreadcrumb"
      ></LeftCondition>
    </div>
    <div class="right-content">
      <div class="stat-breadCrumb">
        <template v-for="(item, index) in breadCrumb" :key="index">
          <span class="split" v-if="index !== 0">></span>
          <span
            :class="
              (index > 1 && index < breadCrumb.length - 2) ||
              item.title === $t('$condition5')
                ? 'blue'
                : ''
            "
            @click="
              ;(index > 1 && index < breadCrumb.length - 2) ||
              item.title === $t('$condition5')
                ? changeCid(item)
                : ''
            "
          >
            {{ item.title }}
          </span>
        </template>
      </div>
      <div class="b-flex stat-tab-content">
        <div
          v-for="item in tabList"
          :key="item.type"
          :class="[tab === item.type ? 'stat-tab-active' : '', 'stat-tab']"
          @click="switchTab(item.type)"
        >
          <i :class="item.icon"></i>
          {{ item.name }}
          <Tooltip v-if="item.tootip" :msg="item.msg"></Tooltip>
        </div>
      </div>
      <div class="tab-content">
        <ScaleIndex
          v-if="tab === '1'"
          :condition="condition"
          @research="handleResearch"
          ref="scaleRef"
        ></ScaleIndex>
        <Trend v-if="tab === '2'" :condition="condition" ref="trendRef"></Trend>
        <HotShop
          v-if="
            tab === '4' &&
            (market === 'rakuten'
              ? getAllAuthEnt('RakutenShopSearch')
              : market === 'yahoo'
              ? getAllAuthEnt('YahooShopSearch')
              : getAllAuthEnt('AmazonShopSearch'))
          "
          :condition="condition"
          ref="hotShopRef"
          @switchTab="changeTabFromShopToScale"
        ></HotShop>
        <CategoryPrice
          v-if="tab === '7' && getAllAuthEnt('AttributePrice')"
          :condition="condition"
          ref="priceRef"
          @changeTab="changeTab"
        ></CategoryPrice>
        <JanHotItem
          v-if="
            tab === '3' &&
            ((market === 'rakuten' && getAllAuthEnt('RakutenProduct')) ||
              (market === 'yahoo' && getAllAuthEnt('YahooProduct')))
          "
          :condition="condition"
          ref="janItemRef"
        ></JanHotItem>
        <AsinHotItem
          v-if="
            tab === '3' && market === 'amazon' && getAllAuthEnt('AmazonProduct')
          "
          :condition="condition"
          ref="asinItemRef"
        ></AsinHotItem>
        <HotItem
          v-if="
            tab === '5' &&
            (market === 'rakuten'
              ? getAllAuthEnt('RakutenHotItem')
              : market === 'yahoo'
              ? getAllAuthEnt('YahooHotItem')
              : getAllAuthEnt('AmazonHotItem'))
          "
          :condition="condition"
          system="ent"
          ref="hotItemRef"
          @callback="switchTab('1', $event)"
        ></HotItem>
      </div>
    </div>
  </div>
</template>
<script>
import { nextTick, reactive, toRefs, watch } from 'vue'
import { useRouter } from 'vue-router'

import { $t } from 'src/boot/i18n'
import store from 'src/store/index.js'

import Tooltip from 'src/components/Tooltip.vue'

import AsinHotItem from '../AsinHotItem.vue'
import CategoryPrice from '../CategoryPrice.vue'
import HotItem from '../HotItem.vue'
import JanHotItem from '../JanHotItem.vue'
import LeftCondition from '../component/LeftCondition.vue'
import ScaleIndex from './scale/ScaleIndex'
import HotShop from './shop/ShopIndex'
import Trend from './trend/TrendIndex'
export default {
  components: {
    Tooltip,
    CategoryPrice,
    LeftCondition,
    JanHotItem,
    AsinHotItem,
    Trend,
    HotShop,
    HotItem,
    ScaleIndex
  },
  setup() {
    const route = useRouter()
    const state = reactive({
      conditionRef: null,
      scaleRef: null,
      trendRef: null,
      hotShopRef: null,
      hotItemRef: null,
      janItemRef: null,
      asinItemRef: null,
      priceRef: null,
      breadCrumb: [],
      condition: {},
      market: route.currentRoute.value.query?.Cpage || 'rakuten',
      tab: route.currentRoute.value.query?.type || '1',
      tabList: [
        { type: '1', name: $t('$stat_shopScale'), icon: 'far fa-dot-circle' },
        {
          type: '2',
          name: $t('$stat_shopSituation'),
          icon: 'fas fa-chart-line'
        }
      ]
    })
    if (getAllAuthEnt('AttributePrice')) {
      // 价格带权限
      state.tabList.push({
        type: '7',
        name: $t('$stat_shopPrice'),
        icon: 'fas fa-chart-line'
      })
    }
    if (state.market === 'amazon' && getAllAuthEnt('AmazonProduct')) {
      // AmazonAsin
      state.tabList.push({
        type: '3',
        name: $t('$stat_asinHotItem'),
        icon: 'far fa-hdd',
        tootip: true,
        msg: $t('$stat_asinHotItem_tootip')
      })
    }
    if (
      (state.market === 'rakuten' && getAllAuthEnt('RakutenProduct')) ||
      (state.market === 'yahoo' && getAllAuthEnt('YahooProduct'))
    ) {
      // RakutenJAN别人气商品 || 可以访问YahooJAN别人气商品
      state.tabList.push({
        type: '3',
        name: $t('$stat_janHotItem'),
        icon: 'far fa-hdd',
        tootip: true,
        msg: $t('$stat_janHotItem_tootip')
      })
    }
    if (
      (state.market === 'rakuten' && getAllAuthEnt('RakutenHotItem')) ||
      (state.market === 'yahoo' && getAllAuthEnt('YahooHotItem')) ||
      (state.market === 'amazon' && getAllAuthEnt('AmazonHotItem'))
    ) {
      // 人气商品
      state.tabList.push({
        type: '5',
        name: $t('$stat_hotItem'),
        icon: 'fas fa-cube',
        tootip: true,
        msg: $t('$stat_hotItem_tootip')
      })
    }
    if (
      (state.market === 'rakuten' && getAllAuthEnt('RakutenShopSearch')) ||
      (state.market === 'yahoo' && getAllAuthEnt('YahooShopSearch')) ||
      (state.market === 'amazon' && getAllAuthEnt('AmazonShopSearch'))
    ) {
      // 人气店铺
      state.tabList.push({
        type: '4',
        name: $t('$stat_hotShop'),
        icon: 'fas fa-shopping-cart'
      })
    }
    if (route.currentRoute.value.query?.cid_path) {
      state.condition.cid_path = decodeURIComponent(
        route.currentRoute.value.query.cid_path
      )
    }
    if (route.currentRoute.value.query?.maker_title) {
      state.condition.maker_title = decodeURIComponent(
        route.currentRoute.value.query.maker_title
      )
    }
    if (route.currentRoute.value.query?.unique_shop_code) {
      state.condition.unique_shop_code = decodeURIComponent(
        route.currentRoute.value.query.unique_shop_code
      )
    }
    if (route.currentRoute.value.query?.date_start) {
      state.condition.date_start = route.currentRoute.value.query.date_start
    }
    if (route.currentRoute.value.query?.date_end) {
      state.condition.date_end = route.currentRoute.value.query.date_end
    }

    if (route.currentRoute.value.query?.calculation) {
      state.condition.calculation = route.currentRoute.value.query.calculation
    }

    if (route.currentRoute.value.query?.market) {
      state.condition.market = route.currentRoute.value.query.market
    }

    if (route.currentRoute.value.query?.condition) {
      state.condition = {
        ...state.condition,
        ...JSON.parse(
          decodeURIComponent(route.currentRoute.value.query.condition)
        )
      }
    }
    state.condition.product_type = 'ent'
    function getCategoryListArr(arr) {
      if (arr?.length > 0) {
        state.breadCrumb = []
        state.breadCrumb.push(
          {
            title: state.market.replace(
              state.market[0],
              state.market[0].toUpperCase()
            )
          },
          { title: $t('$stat_stat') }
        )
        state.tabList.forEach((item) => {
          if (item.type === state.tab) {
            if (state.tab === '3') {
              state.breadCrumb.push({ title: $t('$stat_hot_item') })
            } else {
              state.breadCrumb.push({ title: item.name })
            }
          }
        })
        state.breadCrumb.splice(2, 0, ...arr)
      } else {
        state.tabList.forEach((item) => {
          if (item.type === state.tab) {
            if (state.tab === '3') {
              state.breadCrumb[state.breadCrumb.length - 1].title =
                $t('$stat_hot_item')
            } else {
              state.breadCrumb[state.breadCrumb.length - 1].title = item.name
            }
          }
        })
      }
    }
    function switchTab(type, param) {
      state.tab = type
      if (param) {
        state.condition.shop_title = param.shop_title
        state.condition.platform_shop_code = param.platform_shop_code
      }
      searchData()
      route.push({
        name: 'ent',
        query: { type: state.tab, Cpage: state.market }
      })
    }

    async function handleResearch(params) {
      if (params.segmentType === 'category') {
        await state.conditionRef.nextCid(params.info.cid_path)
      } else if (params.segmentType === 'maker') {
        state.condition.maker_title = params.info.maker_title
      } else if (params.segmentType === 'age') {
        state.condition.age = params.info.age_key
      } else if (params.segmentType === 'gender') {
        state.condition.gender = params.info.gender_key
      } else if (params.segmentType === 'price_segment') {
        state.condition.price_start = params.info.price_start
        state.condition.price_end = params.info.price_end
      }
      if (params.segmentType !== 'category') {
        state.scaleRef.getData()
      }
    }
    watch(
      () => state.condition.calculation,
      (newVal, oldval) => {
        state.tabList = [
          { type: '1', name: $t('$stat_shopScale'), icon: 'far fa-dot-circle' },
          {
            type: '2',
            name: $t('$stat_shopSituation'),
            icon: 'fas fa-chart-line'
          }
        ]
        if (getAllAuthEnt('AttributePrice')) {
          // 价格带权限
          state.tabList.push({
            type: '7',
            name: $t('$stat_shopPrice'),
            icon: 'fas fa-chart-line'
          })
        }
        if (state.market === 'amazon' && getAllAuthEnt('AmazonProduct')) {
          // AmazonAsin
          state.tabList.push({
            type: '3',
            name: $t('$stat_asinHotItem'),
            icon: 'far fa-hdd',
            tootip: true,
            msg: $t('$stat_asinHotItem_tootip')
          })
        }
        if (
          (state.market === 'rakuten' && getAllAuthEnt('RakutenProduct')) ||
          (state.market === 'yahoo' && getAllAuthEnt('YahooProduct'))
        ) {
          // RakutenJAN别人气商品 || 可以访问YahooJAN别人气商品
          state.tabList.push({
            type: '3',
            name: $t('$stat_janHotItem'),
            icon: 'far fa-hdd',
            tootip: true,
            msg: $t('$stat_janHotItem_tootip')
          })
        }
        if (
          (state.market === 'rakuten' && getAllAuthEnt('RakutenHotItem')) ||
          (state.market === 'yahoo' && getAllAuthEnt('YahooHotItem')) ||
          (state.market === 'amazon' && getAllAuthEnt('AmazonHotItem'))
        ) {
          // 人气商品
          state.tabList.push({
            type: '5',
            name: $t('$stat_hotItem'),
            icon: 'fas fa-cube',
            tootip: true,
            msg: $t('$stat_hotItem_tootip')
          })
        }
        if (
          (state.market === 'rakuten' && getAllAuthEnt('RakutenShopSearch')) ||
          (state.market === 'yahoo' && getAllAuthEnt('YahooShopSearch')) ||
          (state.market === 'amazon' && getAllAuthEnt('AmazonShopSearch'))
        ) {
          // 人气店铺
          state.tabList.push({
            type: '4',
            name: $t('$stat_hotShop'),
            icon: 'fas fa-shopping-cart'
          })
        }
        if (state.condition.calculation === 'v1' && state.market === 'amazon') {
          for (let i = 0; i < state.tabList.length; i++) {
            if (state.tabList[i].type === '5') {
              state.tabList.splice(i, 1)
              i--
            }
            if (state.tabList[i].type === '4') {
              state.tabList.splice(i, 1)
              i--
            }
          }
        }
      },
      {
        deep: true,
        immediate: true
      }
    )
    function searchData(categoryArr) {
      getCategoryListArr(categoryArr)
      if (
        state.tab === '5' &&
        ((state.market === 'rakuten' && getAllAuthEnt('RakutenHotItem')) ||
          (state.market === 'yahoo' && getAllAuthEnt('YahooHotItem')) ||
          (state.market === 'amazon' && getAllAuthEnt('AmazonHotItem')))
      ) {
        nextTick(() => {
          state.hotItemRef.getData('')
        })
      } else if (state.tab === '7' && getAllAuthEnt('AttributePrice')) {
        nextTick(() => {
          state.priceRef.getDefault()
        })
      } else if (
        state.tab === '3' &&
        state.market === 'amazon' &&
        getAllAuthEnt('AmazonProduct')
      ) {
        nextTick(() => {
          state.asinItemRef.getData('')
        })
      } else if (
        state.tab === '3' &&
        ((state.market === 'rakuten' && getAllAuthEnt('RakutenProduct')) ||
          (state.market === 'yahoo' && getAllAuthEnt('YahooProduct')))
      ) {
        nextTick(() => {
          state.janItemRef.getData('')
        })
      } else if (state.tab === '1') {
        nextTick(() => {
          state.scaleRef.getData('')
        })
      } else if (state.tab === '2') {
        nextTick(() => {
          state.trendRef.getData('')
        })
      } else if (
        state.tab === '4' &&
        ((state.market === 'rakuten' && getAllAuthEnt('RakutenShopSearch')) ||
          (state.market === 'yahoo' && getAllAuthEnt('YahooShopSearch')) ||
          (state.market === 'amazon' && getAllAuthEnt('AmazonShopSearch')))
      ) {
        nextTick(() => {
          state.hotShopRef.getData('')
        })
      }
    }
    function getAllAuthEnt(auth) {
      return store.getters['example/getAllAuthEnt'](auth)
    }
    function changeCid(param) {
      if (!param.unique_key) {
        state.condition.cid_path = param.cid_path
        state.conditionRef.setCurrentKey(null)
        Object.keys(state.conditionRef.treeRef.store.nodesMap).forEach(
          (key) => {
            state.conditionRef.treeRef.store.nodesMap[key].expanded = false
          }
        )
        searchData([param])
      } else {
        state.conditionRef.expandAndNodeClick(
          state.conditionRef.getCurrentNode(param.unique_key).data,
          state.conditionRef.getCurrentNode(param.unique_key)
        )
      }
    }
    function changeTab(param) {
      state.condition.maker_title = param.maker_title
      state.condition.price_start = param.minPrice
      state.condition.price_end = param.maxPrice
      state.tab = param.tab
      route.push({
        name: 'ent',
        query: { type: state.tab, Cpage: state.market }
      })
      searchData()
    }

    function changeTabFromShopToScale(shopInfo) {
      state.condition.shop_title = shopInfo.shop_title
      state.condition.unique_shop_code = shopInfo.unique_shop_code
      switchTab('1')
    }

    function changeBreadcrumb(categoryArr) {
      getCategoryListArr(categoryArr)
    }
    return {
      ...toRefs(state),
      switchTab,
      handleResearch,
      searchData,
      getAllAuthEnt,
      changeCid,
      changeTab,
      changeTabFromShopToScale,
      changeBreadcrumb
    }
  }
}
</script>
<style scoped lang="scss">
.tab-content {
  min-height: 666px;
  background: #ffffff;
  box-shadow: 0 2px 3px rgba(0, 0, 0, 0.15);
  padding: 20px 10px 60px;
}
.blue {
  color: #337ab7;
  text-decoration: none;
  cursor: pointer;
}
.blue:hover {
  text-decoration: underline;
}
</style>
