<template>
  <!--// FIXME: Can I delete? -->
  <!-- <div class="condition-history" @click="openDialog">
    <i class="fas fa-history"></i>
  </div> -->
  <!-- <el-dialog-v2 v-model="showDialog" title="" width="800px" :show-close="true">
    <p
      @click="selectCondition(item)"
      v-for="(item, index) in conditionListRef"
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
        @handleOpenDialog="handleOpenDialog"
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
                ? clickBreadcrumb(item)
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
          @click="switchTab1(item.type, $event)"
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
              v-if="tab === TabType.SCALE"
              :condition="condition"
              @research="handleResearch"
              ref="scaleRef"
            ></ScaleIndex>
            <Trend
              v-if="tab === TabType.TREND"
              :condition="condition"
              ref="trendRef"
            ></Trend>
            <HotShop
              v-if="tab === TabType.SHOP"
              :condition="condition"
              ref="hotShopRef"
              @switchTab="changeTabFromShopToScale"
            ></HotShop>
            <CategoryPrice
              v-if="tab === TabType.CATEGORY_PRICE"
              :condition="condition"
              ref="priceRef"
            ></CategoryPrice>
            <JanHotItem
              v-if="
                tab === TabType.JAN_HOT_ITEM
                && (market === 'rakuten' || market === 'yahoo')
              "
              :condition="condition"
              ref="janItemRef"
              @refresh="refresh($event)"
            ></JanHotItem>
            <AsinHotItem
              v-if="
                tab === TabType.JAN_HOT_ITEM  &&
                market === 'amazon'
              "
              :condition="condition"
              ref="asinItemRef"
              @refresh="refresh($event)"
            ></AsinHotItem>
            <HotItem
              v-if="tab === TabType.HOT_ITEM"
              :condition="condition"
              system="ent"
              ref="hotItemRef"
              @callback="switchTab(TabType.SCALE, $event)"
              @refresh="refresh($event)"
            ></HotItem>
            <template v-if="isTagGroup">
              <MakerScale
                v-if="tab === TabType.MAKER_SCALE && !isTag"
                :condition="condition"
                :isEnt="true"
                @research="handleResearch"
                ref="makerScaleRef"
              ></MakerScale>
              <MakerTrend
                v-if="tab === TabType.MAKER_TREND && !isTag"
                :condition="condition"
                :isEnt="true"
                ref="makerTrendRef"
              ></MakerTrend>
            </template>
          </div>
        </div>
      </div>
    </div>
    <BrandAnalysisDialog ref="dialogRef" />
  </div>
</template>
<script>
import { nextTick, reactive, toRefs, ref, computed } from 'vue'
import { useRoute } from 'vue-router'

import { isEqual } from 'lodash'

import { $t } from 'src/boot/i18n'
import router from 'src/router/index.js'
import store from 'src/store/index.js'

import BrandAnalysisDialog from 'src/components/BrandAnalysisDialog'
import ConditionFrame from 'src/components/ConditionFrame.vue'
import Tooltip from 'src/components/Tooltip.vue'
import MakerScale from 'src/components/pages/stat/scale/MakerScaleIndex'
import MakerTrend from 'src/components/pages/stat/trend/MakerTrendIndex'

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
    EntTopCondition,
    MakerScale,
    MakerTrend,
    BrandAnalysisDialog
  },
  setup() {
    const TabType = {
      // ジャンル規模
      SCALE: '1',
      // ジャンル情勢
      TREND: '2',
      // JAN別人気商品 | AmazonAsin
      JAN_HOT_ITEM: '3',
      // 人気ショップ
      SHOP: '4',
      // 人気商品
      HOT_ITEM: '5',
      // ジャンル価格分布
      CATEGORY_PRICE: '7',
      // タグシェア
      MAKER_SCALE: '8',
      // タグ情勢
      MAKER_TREND: '9'
    }
    Object.freeze(TabType)
    const route = useRoute()
    const state = reactive({
      isFinished: false,
      conditionRef: null,
      scaleRef: null,
      trendRef: null,
      hotShopRef: null,
      hotItemRef: null,
      janItemRef: null,
      makerScaleRef: null,
      makerTrendRef: null,
      dialogRef:null,
      asinItemRef: null,
      priceRef: null,
      topConditionRef: null,
      // showDialog: false,
      breadCrumb: [],
      condition: {},
      market: route.query?.Cpage || 'rakuten',
      tab: route.query?.type || TabType.SCALE,
      tabList: [
        {
          type: TabType.SCALE,
          name: $t('$stat_shopScale'),
          icon: 'fas fa-chart-bar'
        },
        {
          type: TabType.TREND,
          name: $t('$stat_shopSituation'),
          icon: 'fas fa-chart-line'
        }
      ]
    })

    /**
     * LocalStorage に保存される条件名
     */
    const key = state.market + 'entSearchCondition'

    /**
     * LocalStorage key 存在チェック
     * @return {boolean}
     */
    const isSet = (key) => {
      return !!(localStorage.getItem(key));
    }

    /**
     * 価格指定の空白を削除する関数
     * @param {Object} json
     * @return {Object}
     */
     const deleteBlank = (json) => {
      if (json.length !== 0) {
        json.forEach((condition) => {
          if (condition.price_start === '') {
            delete condition.price_start
          }
          if (condition.price_end === '') {
            delete condition.price_end
          }
        })
        return json
      } else {
        return json
      }
    }

    /**
     * LocalStorageから前回検索を取得
     * @returns {Object} 検索条件オブジェクト
     */
    const loadPrevious = () => {
      const string = isSet(key) ? localStorage.getItem(key) : []
      const json = JSON.parse(string)
      const result = deleteBlank(json)
      return result
    }

    /**
     * 不正な価格指定を削除する関数
     * @return {void}
     */
    const adjustCondition = () => {
      if (state.condition.price_start === "") {
        delete state.condition.price_start
      }
      if (state.condition.price_end === "") {
        delete state.condition.price_end
      }
    }

    /**
     * 重複チェックする。重複インデックス or 見つからない時は -1 を返す。
     * @param {Object} condition - 現在の条件
     * @param {Object} list - LocalStorageにある過去の条件
     * @returns {number}
     */
    const isDuplicate = (condition, list) => {
      let duplicateIndex = -1
      if(list > 2) {
        return duplicateIndex
      }
      list.some((item, index) => {
        if (isEqual(item, condition)) {
          duplicateIndex = index
          return true
        }
        return false
      })
      return duplicateIndex
    }

    /**
     * （重複ある場合）最後の要素と交換
     * @param {number} index - 重複しているインデックス
     * @param {Object} list - LocalStorageにある過去の条件
     */
    const swap = (index, list) => {
      const last = list[list.length - 1]
      list[list.length - 1] = list[index]
      list[index] = last
      return list
    }

    /**
     * （重複ない場合）5個未満なら追加
     * @param {Object} condition - 現在の条件
     * @param {Object} conditionList - LocalStorageにある過去の条件
     */
    const add = (condition, conditionList) => {
      const MAX = 5
      const list = conditionList
      if (list.length >= MAX) {
        list.shift()
      }
      list.push(condition)
      return list
    }

    /**
     * 検索条件を保存
     * @return {void}
     */
    const saveConditionList = () => {
      let list = loadPrevious()
      const duplicateIndex = isDuplicate(state.condition, list)
      if (duplicateIndex === -1) {
        list = add(state.condition, list)
      } else {
        list = swap(duplicateIndex,list)
      }
      const adjusted = deleteBlank(list)
      localStorage.setItem(key, JSON.stringify(adjusted))
    }

    // FIXME: Can I delete?
    const conditionListRef = ref(isSet(key) ? loadPrevious() : [])

    const isTag = computed(() => {
      return state.condition.tag_id
    })

    const isTagGroup = computed(() => {
      return state.condition.tag_group_id
    })

    // FIXME: Can I delete?
    if (conditionListRef.value.length > 0) {
      state.condition = conditionListRef.value[conditionListRef.value.length - 1]
    }

    // ジャンル価格分布
    state.tabList.push({
      type: TabType.CATEGORY_PRICE,
      name: $t('$stat_shopPrice'),
      icon: 'fas fa-table'
    })

    if (state.market === 'amazon') {
      // AmazonAsin
      state.tabList.push({
        type: TabType.JAN_HOT_ITEM,
        name: $t('$stat_asinHotItem'),
        icon: 'fa fa-fw fa-barcode',
        tooltip: true,
        msg: $t('$stat_asinHotItem_tooltip')
      })
    }

    if (state.market === 'rakuten' || state.market === 'yahoo') {
      // RakutenJAN別人気商品 || YahooJAN別人気商品
      state.tabList.push({
        type: TabType.JAN_HOT_ITEM,
        name: $t('$stat_janHotItem'),
        icon: ' fa fa-fw fa-barcode',
        tooltip: true,
        msg: $t('$stat_janHotItem_tooltip')
      })
    }

    // 人気商品
    state.tabList.push({
      type: TabType.HOT_ITEM,
      name: $t('$stat_hotItem'),
      icon: 'fas fa-shopping-cart',
      tooltip: true,
      msg: $t('$stat_hotItem_tooltip')
    })

    // 人気ショップ
    state.tabList.push({
      type: TabType.SHOP,
      name: $t('$stat_hotShop'),
      icon: 'fas fa-store'
    })

    if (route.query?.reset) {
      state.condition = {}
    }

    if (route.query?.cid_path) {
      state.condition.cid_path = decodeURIComponent(route.query.cid_path)
    }

    if (route.query?.maker_title) {
      state.condition.maker_title = decodeURIComponent(route.query.maker_title)
    }

    if (route.query?.brand_title) {
      state.condition.brand_title = decodeURIComponent(route.query.brand_title)
    }

    if (route.query?.price_start && route.query.price_start !== '') {
        state.condition.price_start = route.query.price_start
    }

    if (route.query?.price_end && route.query?.price_end !== '') {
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

    function handleOpenDialog() {
      state.dialogRef.openDialog()
    }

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
            if (state.tab === TabType.JAN_HOT_ITEM) {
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
            if (state.tab === TabType.JAN_HOT_ITEM) {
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
        show_num: params.show_num,
        differ_num: params.differ_num,
        differ_price: params.differ_price,
        other_price: params.other_price,
        is_include_others: params.is_include_others,
        group_type: params.group_type,
        sort_type: params.sort_type,
        keyword: params.keyword,
        cutType: params.cutType,
        defaultPrice: params.defaultPrice,
      }
      adjustCondition()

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

    // タグID、タググループIDのどちらかありの場合は、人気商品に遷移させる
    // タグID、タググループIDどちらもなしの場合かつタグ情勢とタグシェアの場合は、ジャンル規模に遷移させる
    function switchTabForTagSearch() {
      const nextTabType = (isTagGroup.value || isTag.value)
        ? TabType.HOT_ITEM
        : (state.tab === TabType.MAKER_SCALE || state.tab === TabType.MAKER_TREND)
          ? TabType.SCALE
          : state.tab

      if (state.tab !== nextTabType) {
        state.tab = nextTabType
        router.push({
          name: 'ent',
          query: {
            type: nextTabType
          }
        })
      }
    }

    let a = 0
    async function getReload($event) {
      switchTabForTagSearch()

      if (a === 0) {
        state.isFinished = true
        getCategoryListArr($event)
      }
      if (state.tab === TabType.CATEGORY_PRICE) {
        nextTick(() => {
          state.topConditionRef.searchData(true)
        })
        return
      }
      a++
      searchData($event)
    }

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
      router.push({
        name: 'ent',
        query: { type: state.tab, Cpage: state.market }
      })

      nextTick(() => {
        if (state.tab === TabType.CATEGORY_PRICE) {
          state.topConditionRef.searchData(true)
        } else {
          state.topConditionRef.searchData()
        }
      })
    }

    function switchTab1(type, $event) {
      if ($event.ctrlKey || $event.metaKey) {
        window.open(
          `${process.env.BASEURL}/v/statEnt?Cpage=${
            route.query?.Cpage || 'rakuten'
          }&type=${type}`,
          '_blank'
        )
      } else {
        switchTab(type)
      }
    }

    async function handleResearch(params) {
      if (params.segmentType === 'category') {
        await state.conditionRef.nextCid(params.info.cid_path)
      } else if (params.segmentType === 'maker') {
        state.condition.maker_title = params.info.maker_title
        state.topConditionRef.segment_type = 'category'
        state.condition.segment_type = 'category'
      } else if (params.segmentType === 'brand'){
        state.condition.brand_title = params.info.brand_name
        state.condition.brand_id = params.info.brand_id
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

    // タブ名を取得する
    function getTabName() {
      const commonTabs = [{
        type: TabType.HOT_ITEM,
        name: $t('$stat_hotItem'),
        icon: 'fas fa-shopping-cart'
      },
      {
        type: TabType.SHOP,
        name: $t('$stat_hotShop'),
        icon: 'fas fa-store'
      }]

      if (isTagGroup.value) {
        state.tabList = [
          {
            type: TabType.MAKER_SCALE,
            name: $t('$maker6'),
            icon: 'fas fa-chart-bar'
          },
          {
            type: TabType.MAKER_TREND,
            name: $t('$maker7'),
            icon: 'fas fa-chart-line'
          },
          ...commonTabs
        ]
      } else if (isTag.value) {
        state.tabList = [
          {
            type: TabType.HOT_ITEM,
            name: $t('$stat_hotItem'),
            icon: 'fas fa-shopping-cart',
            tooltip: true,
            msg: $t('$stat_hotItem_tooltip')
          },
          {
            type: TabType.SHOP,
            name: $t('$stat_hotShop'),
            icon: 'fas fa-store'
          }
        ]
      } else {
        state.tabList = [
          {
            type: TabType.SCALE,
            name: $t('$stat_shopScale'),
            icon: 'fas fa-chart-bar'
          },
          {
            type: TabType.TREND,
            name: $t('$stat_shopSituation'),
            icon: 'fas fa-chart-line'
          },
          {
            type: TabType.CATEGORY_PRICE,
            name: $t('$stat_shopPrice'),
            icon: 'fas fa-table'
          },
          state.market === 'amazon'
            ?
              {
                type: TabType.JAN_HOT_ITEM,
                name: $t('$stat_asinHotItem'),
                icon: 'fa fa-fw fa-barcode',
                tooltip: true,
                msg: $t('$stat_asinHotItem_tooltip')
              }
            :
              {
                type: TabType.JAN_HOT_ITEM,
                name: $t('$stat_janHotItem'),
                icon: ' fa fa-fw fa-barcode',
                tooltip: true,
                msg: $t('$stat_janHotItem_tooltip')
              },
          ...commonTabs
        ]
      }
    }

    // タブのデータを取得する
    function geTabData() {
      if (state.tab === TabType.HOT_ITEM) {
        nextTick(() => {
          state.hotItemRef.getData('')
        })
      } else if (state.tab === TabType.CATEGORY_PRICE) {
        nextTick(() => {
          state.priceRef.getData()
        })
      } else if (
        state.tab === TabType.JAN_HOT_ITEM
        && state.market === 'amazon'
      ) {
        nextTick(() => {
          state.asinItemRef.getData('')
        })
      } else if (
        state.tab === TabType.JAN_HOT_ITEM
        && (state.market === 'rakuten' || state.market === 'yahoo')
      ) {
        nextTick(() => {
          state.janItemRef.getData('')
        })
      } else if (state.tab === TabType.SCALE) {
        nextTick(() => {
          state.scaleRef.getData('')
        })
      } else if (state.tab === TabType.TREND) {
        nextTick(() => {
          state.trendRef.getData('')
        })
      } else if (
        state.tab === TabType.SHOP
        && (
          state.market === 'rakuten'
          || state.market === 'yahoo'
          || state.market === 'amazon'
        )
      ) {
        nextTick(() => {
          state.hotShopRef.getData('')
        })
      } else if (state.tab === TabType.MAKER_SCALE) {
        nextTick(() => {
          state.makerScaleRef.getData('')
        })
      } else if (state.tab === TabType.MAKER_TREND) {
        nextTick(() => {
          state.makerTrendRef.getData('')
        })
      }
    }

    // パンくずリストにタグ情報を追加する
    function addTagBreadcrumb(arr) {
      state.breadCrumb = state.breadCrumb.filter((item) => {
        return !['tagGroup', 'tag'].includes(item.type)
      })

      const index = state.breadCrumb.length - 1
      const tmpArr = []
      arr.forEach((item) => {
        if (item.type === 'tagGroup') {
          tmpArr.push({ ...item, title: item.tgLabel })
        } else {
          tmpArr.push({ ...item, title: item.tLabel })
        }
      })
      state.breadCrumb.splice(index, 0, ...tmpArr)
    }

    function getTagBreadcrumb() {
      if (state.condition.tag_group_id) {
        const breadCrumbParams = [
          {
            type: 'tagGroup',
            value: state.condition?.tagInfo?.tgId,
            tgId: state.condition?.tagInfo?.tgId,
            tgLabel: state.condition?.tagInfo?.tgLabel,
            tLabel: '',
            tId: ''
          }
        ]
        addTagBreadcrumb(breadCrumbParams)
      } else if (state.condition.tag_id) {
        const breadCrumbParams = [
          {
            type: 'tagGroup',
            value: state.condition?.tagInfo?.tgId,
            tgId: state.condition?.tagInfo?.tgId,
            tgLabel: state.condition?.tagInfo?.tgLabel,
            tLabel: '',
            tId: '',
            title: state.condition?.tagInfo?.tgLabel
          },
          {
            type: 'tag',
            tId: state.condition?.tagInfo?.tId,
            tLabel: state.condition?.tagInfo?.tLabel,
            title: state.condition?.tagInfo?.tLabel
          }
        ]
        addTagBreadcrumb(breadCrumbParams)
      }
    }

    function searchData(categoryArr) {
      saveConditionList()
      getTabName()
      getCategoryListArr(categoryArr)
      getTagBreadcrumb()
      geTabData()
    }

    function getAllAuth(auth) {
      return store.getters['example/getAllAuth'](auth)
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

    function clickBreadcrumbTag(param) {
      if (param.type !== 'tag') {
        state.condition.tag_group_id = param.tgId
        delete state.condition.tag_id
        searchData()
        const index = state.breadCrumb.length - 2
        if (state.breadCrumb[index].type === 'tag') {
          state.breadCrumb.splice(index, 1)
        }
      }
    }

    function clickBreadcrumb(param) {
      if (['tag', 'tagGroup'].includes(param.type)) {
        clickBreadcrumbTag(param)
      } else {
        changeCid(param)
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
      switchTab(TabType.SCALE)
    }

    function changeBreadcrumb(categoryArr) {
      getCategoryListArr(categoryArr)
    }
    // FIXME: Can I delete?
    // function openDialog() {
    //   state.showDialog = true
    //   conditionListRef.value = localStorage.getItem(
    //     key
    //   )
    //     ? JSON.parse(localStorage.getItem(key))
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
      if (getAllAuth('AllCategory')) {
        return 1
      } else {
        return 2
      }
    })

    return {
      ...toRefs(state),
      TabType,
      isTag,
      isTagGroup,
      switchTab,
      switchTab1,
      handleResearch,
      searchData,
      getAllAuth,
      changeCid,
      changeTab,
      changeTabFromShopToScale,
      clickBreadcrumb,
      changeBreadcrumb,
      changeCondition,
      getReload,
      // selectCondition,
      conditionListRef, // FIXME: Can I delete 'conditionListRef'?
      allCategoryClickAble,
      refresh,
      handleOpenDialog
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
    right: 20px;
    top: 30px;

    i {
      cursor: pointer;
      font-size: 20px;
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
