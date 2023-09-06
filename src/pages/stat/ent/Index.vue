<template>
  <!-- <div class="condition-history" @click="openDialog">
    <i class="fas fa-history"></i>
  </div> -->
  <!-- <el-dialog-v2 v-model="showDialog" title="" width="800px" :show-close="true">
    <p
      @click="selectCondition(item)"
      v-for="(item, index) in consitionlist"
      :key="index"
      class="condition-content"
    >
      {{ item }}
    </p>
  </el-dialog-v2> -->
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
        @search="getReload"
        @changeBreadcrumb="changeBreadcrumb"
      ></LeftCondition>
    </div>
    <div class="right-content">
      <div class="stat-breadCrumb">
        <template v-for="(item, index) in breadCrumb" :key="index">
          <span class="split" v-if="index !== 0">></span>
          <span
            :class="
              index > allCategoryClickAble && index < breadCrumb.length - 2
                ? 'blue'
                : ''
            "
            @click="
              index > allCategoryClickAble && index < breadCrumb.length - 2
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
          <i :class="item.icon" class="b-mr-5"></i>
          {{ item.name }}
          <Tooltip v-if="item.tooltip" :msg="item.msg"></Tooltip>
        </div>
      </div>
      <div class="tab-content" v-if="tabList.length > 0">
        <div class="mainBox">
          <div class="frame-title">
            <ConditionFrame icon="fas fa-sliders-h">
              <EntTopCondition
                v-if="isFinished"
                :tab="tab"
                :condition="condition"
                @changeCondition="changeCondition('changeCondition', $event)"
                @changePrice="changeCondition('changePrice', $event)"
                @searchData="changeCondition('getData', $event)"
                ref="topConditionRef"
              ></EntTopCondition>
            </ConditionFrame>
          </div>
          <div>
            <ScaleIndex
              v-if="tab === '1'"
              :condition="condition"
              @research="handleResearch"
              ref="scaleRef"
            ></ScaleIndex>
            <Trend
              v-if="tab === '2'"
              :condition="condition"
              ref="trendRef"
            ></Trend>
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
            ></CategoryPrice>
            <JanHotItem
              v-if="
                tab === '3' &&
                ((market === 'rakuten' && getAllAuthEnt('RakutenProduct')) ||
                  (market === 'yahoo' && getAllAuthEnt('YahooProduct')))
              "
              :condition="condition"
              ref="janItemRef"
              @refresh="refresh($event)"
            ></JanHotItem>
            <AsinHotItem
              v-if="
                tab === '3' &&
                market === 'amazon' &&
                getAllAuthEnt('AmazonProduct')
              "
              :condition="condition"
              ref="asinItemRef"
              @refresh="refresh($event)"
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
              @refresh="refresh($event)"
            ></HotItem>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
<script>
import {
  nextTick,
  reactive,
  toRefs,
  watch,
  ref,
  onMounted,
  onUnmounted,
  computed
} from 'vue'
import { useRoute } from 'vue-router'

import { isEqual } from 'lodash'

import { $t } from 'src/boot/i18n'
import router from 'src/router/index.js'
import store from 'src/store/index.js'

import ConditionFrame from 'src/components/ConditionFrame.vue'
import Tooltip from 'src/components/Tooltip.vue'

import AsinHotItem from '../AsinHotItem.vue'
import CategoryPrice from '../CategoryPrice.vue'
import HotItem from '../HotItem.vue'
import JanHotItem from '../JanHotItem.vue'
import EntTopCondition from '../component/EntTopCondition.vue'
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
    ScaleIndex,
    ConditionFrame,
    EntTopCondition
  },
  setup() {
    const route = useRoute()
    const state = reactive({
      isFinished: false,
      conditionRef: null,
      scaleRef: null,
      trendRef: null,
      hotShopRef: null,
      hotItemRef: null,
      janItemRef: null,
      asinItemRef: null,
      priceRef: null,
      topConditionRef: null,
      // showDialog: false,
      breadCrumb: [],
      condition: {},
      market: route.query?.Cpage || 'rakuten',
      tab: route.query?.type || '1',
      tabList: [
        {
          type: '1',
          name: $t('$stat_shopScale'),
          icon: 'fas fa-chart-bar'
        },
        {
          type: '2',
          name: $t('$stat_shopSituation'),
          icon: 'fas fa-chart-line'
        }
      ]
    })
    const consitionlist = ref(
      localStorage.getItem(state.market + 'entSearchCondition')
        ? JSON.parse(localStorage.getItem(state.market + 'entSearchCondition'))
        : []
    )
    if (consitionlist.value.length > 0) {
      state.condition = consitionlist.value[consitionlist.value.length - 1]
    }
    if (getAllAuthEnt('AttributePrice')) {
      // 价格带权限
      state.tabList.push({
        type: '7',
        name: $t('$stat_shopPrice'),
        icon: 'fas fa-table'
      })
    }
    if (state.market === 'amazon' && getAllAuthEnt('AmazonProduct')) {
      // AmazonAsin
      state.tabList.push({
        type: '3',
        name: $t('$stat_asinHotItem'),
        icon: 'fa fa-fw fa-barcode',
        tooltip: true,
        msg: $t('$stat_asinHotItem_tooltip')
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
        icon: ' fa fa-fw fa-barcode',
        tooltip: true,
        msg: $t('$stat_janHotItem_tooltip')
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
        icon: 'fas fa-shopping-cart',
        tooltip: true,
        msg: $t('$stat_hotItem_tooltip')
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
        icon: 'fas fa-store'
      })
    }
    if (route.query?.cid_path) {
      state.condition.cid_path = decodeURIComponent(route.query.cid_path)
    }
    if (route.query?.maker_title) {
      state.condition.maker_title = decodeURIComponent(route.query.maker_title)
    }
    if (route.query?.price_start) {
      state.condition.price_start = route.query.price_start
    }
    if (route.query?.price_end) {
      state.condition.price_end = route.query.price_end
    }
    if (route.query?.unique_shop_code) {
      state.condition.unique_shop_code = decodeURIComponent(
        route.query.unique_shop_code
      )
    }
    if (route.query?.date_start) {
      state.condition.date_start = route.query.date_start
    }
    if (route.query?.date_end) {
      state.condition.date_end = route.query.date_end
    }

    if (route.query?.calculation) {
      state.condition.calculation = route.query.calculation
    }

    if (route.query?.market) {
      state.condition.market = route.query.market
    }

    if (route.query?.condition) {
      state.condition = {
        ...state.condition,
        ...JSON.parse(decodeURIComponent(route.query.condition))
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
    function changeCondition(type, params) {
      state.condition = {
        ...state.condition,
        segment_type: params.segment_type,
        price_segment_num: params.price_segment_num,
        show_type: params.show_type,
        priceStart: params.priceStart,
        priceEnd: params.priceEnd,
        maker_num: params.maker_num,
        differ_num: params.differ_num,
        differ_price: params.differ_price,
        other_price: params.other_price,
        other_maker: params.other_maker,
        sort_type: params.sort_type,
        keyword: params.keyword,
        cutType: params.cutType,
        defaultPrice: params.defaultPrice
      }
      if (type === 'changePrice') {
        if (
          state.condition.price_start &&
          state.condition.price_start > params.priceStart
        ) {
          state.condition.price_start = params.priceStart
        }
        if (
          state.condition.price_end &&
          state.condition.price_end < params.priceEnd
        ) {
          state.condition.price_end = params.priceEnd
        }

        searchData()
      }
      if (type === 'getData') {
        searchData()
      }
    }
    let a = 0
    async function getReload($event) {
      if (a === 0) {
        state.isFinished = true
        getCategoryListArr($event)
      }
      if (state.tab === '7') {
        nextTick(() => {
          state.topConditionRef.searchData(true)
        })
        return
      }
      a++
      searchData($event)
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
    function refresh(param) {
      state.condition.cid_path = param.cid_path
      state.conditionRef.nextCid(state.condition.cid_path)
    }
    function switchTab(type, param) {
      state.tab = type
      if (param) {
        state.condition = {
          ...state.condition,
          ...param
        }
      }
      const isMac = /macintosh|mac os x/i.test(navigator.userAgent)
      if (
        (keyDownKey.value === 17 && !isMac) ||
        (keyDownKey.value === 43 && isMac)
      ) {
        window.open(
          `${process.env.BASEURL}/v/statEnt?Cpage=${
            route.query?.Cpage || 'rakuten'
          }&type=${state.tab}`,
          '_blank'
        )
      } else {
        router.push({
          name: 'ent',
          query: { type: state.tab, Cpage: state.market }
        })
        if (state.tab === '7') {
          state.topConditionRef.searchData(true)
        } else {
          state.topConditionRef.searchData()
        }
      }
    }

    async function handleResearch(params) {
      if (params.segmentType === 'category') {
        await state.conditionRef.nextCid(params.info.cid_path)
      } else if (params.segmentType === 'maker') {
        state.condition.maker_title = params.info.maker_title
        state.topConditionRef.segment_type = 'category'
        state.condition.segment_type = 'category'
      } else if (params.segmentType === 'age') {
        state.condition.age = params.info.age_key
        state.topConditionRef.segment_type = 'category'
        state.condition.segment_type = 'category'
      } else if (params.segmentType === 'gender') {
        state.condition.gender = params.info.gender_key
        state.topConditionRef.segment_type = 'category'
        state.condition.segment_type = 'category'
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
          {
            type: '1',
            name: $t('$stat_shopScale'),
            icon: 'fas fa-chart-bar'
          },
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
            icon: 'fas fa-table'
          })
        }
        if (state.market === 'amazon' && getAllAuthEnt('AmazonProduct')) {
          // AmazonAsin
          state.tabList.push({
            type: '3',
            name: $t('$stat_asinHotItem'),
            icon: ' fa fa-fw fa-barcode',
            tooltip: true,
            msg: $t('$stat_asinHotItem_tooltip')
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
            icon: ' fa fa-fw fa-barcode',
            tooltip: true,
            msg: $t('$stat_janHotItem_tooltip')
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
            icon: 'fas fa-shopping-cart',
            tooltip: true,
            msg: $t('$stat_hotItem_tooltip')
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
            icon: 'fas fa-store'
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
      const conditionList = localStorage.getItem(
        state.market + 'entSearchCondition'
      )
        ? JSON.parse(localStorage.getItem(state.market + 'entSearchCondition'))
        : []
      if (conditionList.length < 1) {
        conditionList.push(state.condition)
      } else {
        let flag = true
        conditionList.forEach((item, index) => {
          if (isEqual(item, state.condition)) {
            const obj = conditionList[conditionList.length - 1]
            flag = false
            conditionList[conditionList.length - 1] = item
            conditionList[index] = obj
          }
        })
        if (flag) {
          if (conditionList.length > 4) {
            conditionList.splice(0, 1)
            conditionList.push(state.condition)
          } else {
            conditionList.push(state.condition)
          }
        }
      }

      localStorage.setItem(
        state.market + 'entSearchCondition',
        JSON.stringify(conditionList)
      )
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
          state.priceRef.getData()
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
    function changeCid(param, flag = true) {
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
      router.push({
        name: 'ent',
        query: { type: state.tab, Cpage: state.market }
      })
      state.topConditionRef.searchData()
    }

    function changeTabFromShopToScale(shopInfo) {
      state.condition.shop_title = shopInfo.shop_title
      state.condition.unique_shop_code = shopInfo.unique_shop_code
      switchTab('1')
    }

    function changeBreadcrumb(categoryArr) {
      getCategoryListArr(categoryArr)
    }
    // function openDialog() {
    //   state.showDialog = true
    //   consitionlist.value = localStorage.getItem(
    //     state.market + 'entSearchCondition'
    //   )
    //     ? JSON.parse(localStorage.getItem(state.market + 'entSearchCondition'))
    //     : []
    // }
    // function selectCondition(params) {
    //   state.showDialog = false
    //   state.isFinished = false
    //   state.condition = params
    //   nextTick(() => {
    //     if (params.cid_path) {
    //       state.conditionRef.initTreeByCid(params.cid_path)
    //     } else {
    //       state.conditionRef.initOption()
    //     }

    //     state.isFinished = true
    //   })
    // }

    const allCategoryClickAble = computed(() => {
      if (getAllAuthEnt('AttributeAllCategory')) {
        return 1
      } else {
        return 2
      }
    })
    return {
      ...toRefs(state),
      switchTab,
      handleResearch,
      searchData,
      getAllAuthEnt,
      changeCid,
      changeTab,
      changeTabFromShopToScale,
      changeBreadcrumb,
      changeCondition,
      getReload,
      // selectCondition,
      consitionlist,
      allCategoryClickAble,
      refresh
      // openDialog
    }
  }
}
</script>
<style scoped lang="scss">
.tab-content {
  background: #fff;
  box-shadow: 0 2px 3px rgb(0 0 0 / 15%);
  min-height: 666px;
  padding: 20px 10px 60px;
}

.blue {
  color: #337ab7;
  cursor: pointer;
  text-decoration: none;
}

.blue:hover {
  text-decoration: underline;
}
.condition-history {
  position: absolute;
  top: 30px;
  right: 20px;
  i {
    font-size: 20px;
    cursor: pointer;
  }
  i:hover {
    color: #337ab7;
  }
}
.condition-content {
  color: #337ab7;
  cursor: pointer;
}
</style>
