<template>
  <div class="main-content">
    <ConditionInitializer
      ref="conditionRef"
      type="ent"
      :market="market"
      :monthOption="monthOption"
      v-model="condition"
      :categoryArr="categoryArr"
      @search="getReload"
      @changeBreadcrumb="changeBreadcrumb"
      @handleOpenDialog="handleOpenDialog"
      @onUpdateCategoryArr="handleUpdateCategoryArr"
      @initializeMenuData="initializeMenuData"
      @initializeMonthOption="initializeMonthOption"
    />
    <div class="right-content">
      <div class="stat-main">
        <div class="pdf-export-container">
          <PdfExportButton
            target-selector=".main-content"
            :filename="pdfFilename"
            :include-csv="true"
            :feature-name="pdfFeatureName"
          />
        </div>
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
        <div class="b-flex-between stat-tab-content">
          <div class="b-flex">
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
          <SelectedModeRadio :currentSelectedPlan="selectedPlan" />
        </div>
        <div class="tab-content" v-if="tabList.length > 0">
          <div class="mainBox">
            <EntSearchConditionPanel
              v-if="isFinished"
              ref="entSearchConditionPanelRef"
              :tab="tab"
              :condition="condition"
              :market="market"
              :genreMenuData="genreMenuData"
              :initialGenreData="getInitialGenreData()"
              :initialTagData="getInitialTagData()"
              :monthList="monthOption"
              :authVisibleMap="conditionRef.authVisibleMap"
              :breadCrumb="breadCrumb"
              @changeCondition="changeCondition('getData', $event)"
              @comparisonActivated="handleComparisonActivated"
              @setCondition="setCondition($event)"
              @setPanelConditionBeforeSearch="handleisSetPanelCondition"
              @updateAlgorithm="updateAlgorithm"
            />
            <div>
              <ScaleIndex
                v-if="tab === StatType.SCALE"
                :condition="condition"
                @research="handleResearch"
                ref="scaleRef"
              ></ScaleIndex>
              <Trend
                v-if="tab === StatType.TREND"
                :condition="condition"
                ref="trendRef"
              ></Trend>
              <HotShop
                v-if="tab === StatType.SHOP"
                :condition="condition"
                ref="hotShopRef"
                @switchTab="changeTabFromShopToScale"
              ></HotShop>
              <CategoryPrice
                v-if="tab === StatType.CATEGORY_PRICE"
                :condition="condition"
                ref="priceRef"
              ></CategoryPrice>
              <JanHotItem
                v-if="
                  tab === StatType.JAN_ASIN_HOT_ITEM &&
                  (market === 'rakuten' || market === 'yahoo')
                "
                :condition="condition"
                ref="janItemRef"
                @refresh="refresh($event)"
              ></JanHotItem>
              <AsinHotItem
                v-if="tab === StatType.JAN_ASIN_HOT_ITEM && market === 'amazon'"
                :condition="condition"
                ref="asinItemRef"
                @refresh="refresh($event)"
              ></AsinHotItem>
              <HotItem
                v-if="tab === StatType.HOT_ITEM"
                :condition="condition"
                system="ent"
                ref="hotItemRef"
                @callback="switchTab(StatType.SCALE, $event)"
                @refresh="refresh($event)"
              ></HotItem>
              <template v-if="isTagGroup">
                <MakerScale
                  v-if="tab === StatType.MAKER_SCALE && !isTag"
                  :condition="condition"
                  :isEnt="true"
                  @research="handleResearch"
                  ref="makerScaleRef"
                ></MakerScale>
                <MakerTrend
                  v-if="tab === StatType.MAKER_TREND && !isTag"
                  :condition="condition"
                  :isEnt="true"
                  ref="makerTrendRef"
                ></MakerTrend>
              </template>
            </div>
          </div>
        </div>
      </div>
      <AiAssistantPanel
        :displayContextText="aiDisplayContextText"
        :displayContextVersion="aiDisplayContextVersion"
        :minimizeButtonInPdfContainer="true"
      />
    </div>
    <BrandAnalysisDialog ref="dialogRef" />
  </div>
</template>
<script>
import { nextTick, reactive, toRefs, ref, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useStore } from 'vuex'

import { until } from '@vueuse/core'

import AsinHotItem from '../AsinHotItem.vue'
import CategoryPrice from '../CategoryPrice.vue'
import HotItem from '../HotItem.vue'
import JanHotItem from '../JanHotItem.vue'
import ConditionInitializer from '../component/ConditionInitializer.vue'
import EntSearchConditionPanel from '../component/EntSearchConditionPanel.vue'
import SelectedModeRadio, {
  RADIO_PLAN_MAP
} from '../component/SelectedModeRadio.vue'
import { StatType, isTagRelatedTab } from '../statType'
import ScaleIndex from './scale/ScaleIndex'
import HotShop from './shop/ShopIndex'
import Trend from './trend/TrendIndex'

import { $t } from '@/boot/i18n'
import AiAssistantPanel from '@/components/AiAssistantPanel.vue'
import BrandAnalysisDialog from '@/components/BrandAnalysisDialog'
import PdfExportButton from '@/components/PdfExportButton.vue'
import Tooltip from '@/components/Tooltip.vue'
import MakerScale from '@/components/pages/stat/scale/MakerScaleIndex'
import MakerTrend from '@/components/pages/stat/trend/MakerTrendIndex'
import store from '@/store/index.js'
import { saveConditionList, isSet, loadPrevious } from '@/util/'
import { initVuexCalculation } from '@/util/calculation.js'

export default {
  components: {
    Tooltip,
    CategoryPrice,
    // LeftCondition,
    // SaveLoadResetCondition,
    JanHotItem,
    AsinHotItem,
    Trend,
    HotShop,
    HotItem,
    ScaleIndex,
    MakerScale,
    MakerTrend,
    BrandAnalysisDialog,
    AiAssistantPanel,
    SelectedModeRadio,
    ConditionInitializer,
    EntSearchConditionPanel,
    PdfExportButton
  },
  setup() {
    const route = useRoute()
    const router = useRouter()

    // 初始化 calculation 从 localStorage 同步到 vuex
    const market = route.query?.Cpage || 'rakuten'
    initVuexCalculation(market, route)

    const state = reactive({
      isFinished: false,
      conditionRef: null,
      saveSearchConditionRef: null,
      entSearchConditionPanelRef: null,
      scaleRef: null,
      trendRef: null,
      hotShopRef: null,
      hotItemRef: null,
      janItemRef: null,
      makerScaleRef: null,
      makerTrendRef: null,
      dialogRef: null,
      asinItemRef: null,
      priceRef: null,
      topConditionRef: null,
      breadCrumb: [],
      condition: {},
      market: route.query?.Cpage || 'rakuten',
      tab: route.query?.type || StatType.SCALE,
      tabList: [
        {
          type: StatType.SCALE,
          name: $t('$stat_shopScale'),
          icon: 'fas fa-chart-bar'
        },
        {
          type: StatType.TREND,
          name: $t('$stat_shopSituation'),
          icon: 'fas fa-chart-line'
        }
      ],
      saveDatas: [],
      selectedPlan: RADIO_PLAN_MAP.ent,
      categoryArr: [],
      genreMenuData: [],
      monthOption: [],
      aiDisplayContextText: '',
      aiDisplayContextVersion: 0
    })

    const TYPE_MAP = {
      1: 'week_a', // 週次A
      2: 'week_b', // 週次B
      30: 'month' // 月次
    }

    const DATE = {
      WEEK_A: TYPE_MAP[1],
      WEEK_B: TYPE_MAP[2],
      MONTH: TYPE_MAP[30]
    }

    /**
     * 不正な価格指定を削除する関数
     * @return {void}
     */
    const adjustCondition = () => {
      if (state.condition.price_start === '') {
        delete state.condition.price_start
      }
      if (state.condition.price_end === '') {
        delete state.condition.price_end
      }
    }

    /**
     * ジャンル価格分布(type=7)では 最小価格 の空値を許容しない
     * @return {void}
     */
    const normalizeCategoryPriceStart = () => {
      if (state.tab !== StatType.CATEGORY_PRICE) return
      const normalized = Number(state.condition.price_start)
      state.condition.price_start = Number.isFinite(normalized) ? normalized : 0
    }

    const isTag = computed(() => {
      return state.condition.tag_id
    })

    const isTagGroup = computed(() => {
      return state.condition.tag_group_id
    })

    function isValidPersistedData(data) {
      if (!data || typeof data.date_type !== 'string') return false

      const {
        date_type: dateType,
        date_start: dateStart,
        date_end: dateEnd
      } = data

      const monthRe = /^\d{4}-\d{2}$/
      const dayRe = /^\d{4}-\d{2}-\d{2}$/

      if (dateType === DATE.MONTH) {
        return monthRe.test(dateStart) && monthRe.test(dateEnd)
      }
      if (dateType === DATE.WEEK_A || dateType === DATE.WEEK_B) {
        return dayRe.test(dateStart) && dayRe.test(dateEnd)
      }
      return false
    }

    // ジャンル価格分布
    state.tabList.push({
      type: StatType.CATEGORY_PRICE,
      name: $t('$stat_shopPrice'),
      icon: 'fas fa-table'
    })

    if (state.market === 'amazon') {
      // AmazonAsin
      state.tabList.push({
        type: StatType.JAN_ASIN_HOT_ITEM,
        name: $t('$stat_asinHotItem'),
        icon: 'fa fa-fw fa-barcode',
        tooltip: true,
        msg: $t('$stat_asinHotItem_tooltip')
      })
    }

    if (state.market === 'rakuten' || state.market === 'yahoo') {
      // RakutenJAN別人気商品 || YahooJAN別人気商品
      state.tabList.push({
        type: StatType.JAN_ASIN_HOT_ITEM,
        name: $t('$stat_janHotItem'),
        icon: ' fa fa-fw fa-barcode',
        tooltip: true,
        msg: $t('$stat_janHotItem_tooltip')
      })
    }

    // 人気商品
    state.tabList.push({
      type: StatType.HOT_ITEM,
      name: $t('$stat_hotItem'),
      icon: 'fas fa-shopping-cart',
      tooltip: true,
      msg: $t('$stat_hotItem_tooltip')
    })

    // 人気ショップ
    state.tabList.push({
      type: StatType.SHOP,
      name: $t('$stat_hotShop'),
      icon: 'fas fa-store'
    })

    function capitalize(str = '') {
      return str.charAt(0).toUpperCase() + str.slice(1)
    }
    /**
     * LocalStorage に保存される条件名（履歴用）
     */
    const key = computed(
      () =>
        state.market +
        capitalize(state.condition.date_type) +
        'EntSearchCondition'
    )
    /**
     * 現在のセッションの検索条件を保存するための固定キー
     * タブ複製時に最新の条件を読み込むために使用
     */
    const currentSessionKey = computed(
      () => `${state.market}_ent_current_session_${state.tab}`
    )
    const currentSessionCategoryArrKey = computed(
      () => `${state.market}_ent_current_session_categoryArr_${state.tab}`
    )

    // URL に date_start が含まれる場合は session を読まない（URL を唯一のソースにする）
    const hasFullConditionInUrl = !!(route.query?.date_start)

    // まず、現在のセッションから条件を読み込む（タブ複製時の最新条件）
    const currentSessionCondition = hasFullConditionInUrl
      ? null
      : localStorage.getItem(currentSessionKey.value)
    let loadedCondition = {}
    if (currentSessionCondition) {
      try {
        const parsed = JSON.parse(currentSessionCondition)
        if (isValidPersistedData(parsed)) {
          loadedCondition = parsed
        }
      } catch (e) {
        console.warn('Failed to parse current session condition', e)
      }
    }

    // セッションからcategoryArrも読み込む（URL に十分な条件がある場合は読まない）
    if (!hasFullConditionInUrl) {
      const currentSessionCategoryArr = localStorage.getItem(currentSessionCategoryArrKey.value)
      if (currentSessionCategoryArr) {
        try {
          state.categoryArr = JSON.parse(currentSessionCategoryArr)
        } catch (e) {
          console.warn('Failed to parse current session categoryArr', e)
        }
      }
    }

    // 次に、履歴から条件を読み込む（セッション条件がない場合）
    const persistReloadRef = ref(
      isSet(key.value) ? loadPrevious(key.value) : []
    )
    if (persistReloadRef.value.length > 0 && !currentSessionCondition) {
      const last = persistReloadRef.value[persistReloadRef.value.length - 1]
      if (isValidPersistedData(last)) {
        loadedCondition = last
      } else {
        console.warn('invalid persisted condition, ignoring', last)
        localStorage.removeItem(key.value)
      }
    }

    // 読み込んだ条件をベースに設定
    state.condition = { ...loadedCondition }

    // URLパラメータで上書き（URLパラメータが存在する場合のみ）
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

    if (route.query?.date_type && route.query.date_type !== '') {
      state.condition.date_type = route.query.date_type
    } else if (!state.condition.date_type) {
      state.condition.date_type = DATE.MONTH
    }

    // price_start と price_end はURLパラメータが存在する場合のみ上書き
    // URLに存在しない場合は、localStorageから読み込んだ値を保持
    if (route.query?.price_start !== undefined) {
      if (route.query.price_start !== '') {
        state.condition.price_start = route.query.price_start
      } else {
        // URLで空文字が指定された場合は削除
        delete state.condition.price_start
      }
    }
    // price_end も同様に処理
    if (route.query?.price_end !== undefined) {
      if (route.query.price_end !== '') {
        state.condition.price_end = route.query.price_end
      } else {
        // URLで空文字が指定された場合は削除
        delete state.condition.price_end
      }
    }

    // show_type と group_type もURLパラメータが存在する場合のみ上書き
    // URLに存在しない場合は、localStorageから読み込んだ値を保持
    if (route.query?.show_type !== undefined) {
      state.condition.show_type = route.query.show_type
    }
    if (route.query?.group_type !== undefined) {
      state.condition.group_type = route.query.group_type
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

    // 画面初期化処理中：最小価格を補正
    normalizeCategoryPriceStart()

    state.condition.product_type = 'ent'

    // other_price と is_include_others のデフォルト値を設定（localStorageから読み込んだ値がない場合）
    if (state.condition.other_price === undefined || state.condition.other_price === null) {
      // include_threshold_statistics もチェック（互換性のため）
      if (state.condition.include_threshold_statistics !== undefined && state.condition.include_threshold_statistics !== null) {
        state.condition.other_price = state.condition.include_threshold_statistics
      } else {
        state.condition.other_price = 1
      }
    }
    if (state.condition.is_include_others === undefined || state.condition.is_include_others === null) {
      state.condition.is_include_others = 1
    }


    function initializeMenuData(data) {
      state.genreMenuData = data
    }

    function getInitialGenreData() {
      const tailGenre = state.categoryArr?.[state.categoryArr.length - 1]
      if (!tailGenre?.cid_path) {
        return null
      }

      return {
        name: tailGenre?.title,
        value: tailGenre?.cid_path,
        uniqueKey: tailGenre?.unique_key
      }
    }

    function getInitialTagData() {
      if (!state.condition.tagInfo || !getInitialGenreData()) {
        return null
      }

      if (state.condition.tagInfo.type === 'tag_group_id') {
        return {
          value: state.condition.tagInfo.tgId,
          name: state.condition.tagInfo.tgLabel,
          isTagGroup: true
        }
      }

      return {
        value: state.condition.tagInfo.tId,
        name: state.condition.tagInfo.tLabel,
        isTagGroup: false,
        tagGroupId: state.condition.tagInfo.tgId,
        tagGroupLabel: state.condition.tagInfo.tgLabel
      }
    }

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
            if (state.tab === StatType.JAN_ASIN_HOT_ITEM) {
              if (state.market === 'amazon') {
                state.breadCrumb.push({ title: $t('$stat_asinHotItem') })
              } else {
                state.breadCrumb.push({ title: $t('$stat_janHotItem') })
              }
            } else {
              state.breadCrumb.push({ title: item.name })
            }
          }
        })

        // パンくずリスタとが１番目がマーケット名、２番目が現在いるタブ名、３番目が現在いるタブ内のタブ名
        // ３番目に現在のジャンルの配列を挿入し、パンくずリストを作成する
        const BREADCRUMB_CATEGORY_INDEX = 2 // 挿入する位置を明示
        state.breadCrumb.splice(BREADCRUMB_CATEGORY_INDEX, 0, ...arr)
      } else {
        state.tabList.forEach((item) => {
          if (item.type === state.tab) {
            if (state.tab === StatType.JAN_ASIN_HOT_ITEM) {
              state.breadCrumb[state.breadCrumb.length - 1].title =
                state.market === 'amazon'
                  ? $t('$stat_asinHotItem')
                  : $t('$stat_janHotItem')
            } else {
              state.breadCrumb[state.breadCrumb.length - 1].title = item.name
            }
          }
        })
      }
    }

    function setCondition(params) {
      state.condition = {
        ...state.condition,
        segment_type: params.segment_type,
        price_segment_num: params.price_segment_num,
        show_type: params.show_type,
        price_start: params.price_start,
        price_end: params.price_end,
        show_num: params.show_num,
        makerDisplayNum: params.makerDisplayNum,
        differ_num: params.differ_num,
        differ_price: params.differ_price,
        other_price: params.other_price,
        is_include_others: params.is_include_others,
        group_type: params.group_type,
        sort_type: params.sort_type,
        keyword: params.keyword,
        cutType: params.cutType,
        defaultPrice: params.defaultPrice,
        cid_path: params.genreData?.value ?? '',
        date_type: params.date_type,
        date_start: params.date_start,
        date_end: params.date_end,
        isComparisonActive: params.isComparisonActive,

        maker_title: params.maker_title,
        shop_title: params.shop_title,
        unique_shop_code: params.unique_shop_code,
        brand_title: params.brand_title,
        brand_id: params.brand_id,
        gender: params.gender,
        // クリック判別用
        isSearchButtonClicked: params.isSearchButtonClicked ?? false
      }

      if (params.genreArr) {
        state.categoryArr = params.genreArr
      }

      // タグの処理
      state.condition.tag_group_id = null
      state.condition.tag_id = null
      state.condition.tagInfo = {}
      if (params.tagData?.isTagGroup && params.tagData?.value) {
        state.condition.tag_group_id = params.tagData.value
        state.condition.tagInfo = {
          tgId: params.tagData.value,
          tgLabel: params.tagData.name,
          type: 'tag_group_id'
        }
      } else if (!params.tagData?.isTagGroup && params.tagData?.value) {
        state.condition.tag_id = params.tagData.value
        state.condition.tagInfo = {
          tId: params.tagData.value,
          tLabel: params.tagData.name,
          type: 'tag_id',
          value: params.tagData.value,
          tgId: params.tagData.tagGroupId,
          tgLabel: params.tagData.tagGroupLabel
        }
      }

      // 条件が変更されたら、現在のセッション条件も更新
      try {
        localStorage.setItem(
          currentSessionKey.value,
          JSON.stringify(state.condition)
        )
        // categoryArrも保存（params.genreArrまたはstate.categoryArrから）
        const categoryArrToSave = params.genreArr || state.categoryArr
        if (categoryArrToSave && categoryArrToSave.length > 0) {
          localStorage.setItem(
            currentSessionCategoryArrKey.value,
            JSON.stringify(categoryArrToSave)
          )
        }
      } catch (e) {
        console.warn('Failed to save current session condition', e)
      }
    }
    const isDoneSetPanelCondition = ref(false)

    function changeCondition(type, params) {
      setCondition(params)
      adjustCondition()

      if (type === 'changePrice') {
        if (
          state.condition.price_start &&
          state.condition.price_start > params.price_start
        ) {
          state.condition.price_start = params.price_start
        }
        if (
          state.condition.price_end &&
          state.condition.price_end < params.price_end
        ) {
          state.condition.price_end = params.price_end
        }

        searchData(params.genreArr)
      }
      if (type === 'getData') {
        searchData(params.genreArr)
      }
    }

    // 次のタブがタグに関連するタブならそのタブに遷移させる
    // タグID、タググループIDのどちらかありの場合は、人気商品に遷移させる
    function switchTabForTagSearch() {
      const isTagRelatedTabVal = isTagRelatedTab(state.tab)
      const isSwitchToHotItem = isTagGroup.value || isTag.value

      const nextTabType = isTagRelatedTabVal
        ? state.tab
        : isSwitchToHotItem
        ? StatType.HOT_ITEM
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

    const a = 0
    async function getReload($event) {
      switchTabForTagSearch()
      state.categoryArr = $event
      if (a === 0) {
        state.isFinished = true
        getCategoryListArr($event)
      }

      // 検索前に各子コンポーネントの初期値をEmitsさせてConditionに反映させる
      isDoneSetPanelCondition.value = false
      await until(isDoneSetPanelCondition).toBe(true)
      searchData($event)
      resetIsDoneSetPanelCondition()
    }

    function refresh(param) {
      state.condition.cid_path = param.cid_path
      state.conditionRef.nextCid(state.condition.cid_path)
    }

    async function switchTab(type, param) {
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

      await until(isDoneSetPanelCondition).toBe(true)
      searchData()
      resetIsDoneSetPanelCondition()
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
        state.condition.cid_path = params.info.cid_path
      } else if (params.segmentType === 'maker') {
        state.condition.maker_title = params.info.maker_title
        state.condition.segment_type = 'category'
      } else if (params.segmentType === 'brand') {
        state.condition.brand_title = params.info.brand_name
        state.condition.brand_id = params.info.brand_id
        state.condition.segment_type = 'category'
      } else if (params.segmentType === 'age') {
        state.condition.age = params.info.age_key
        state.condition.segment_type = 'category'
      } else if (params.segmentType === 'gender') {
        state.condition.gender = params.info.gender_key
        state.condition.segment_type = 'category'
      } else if (params.segmentType === 'price_segment') {
        state.condition.price_start = params.info.price_start
        state.condition.price_end = params.info.price_end
      }
      if (params.info.cid_name && params.info.cid_path) {
        state.categoryArr.push({
          title: params.info.cid_name,
          cid_path: params.info.cid_path
        })
      }

      // 条件更新を強制実行し、子コンポーネントが変化を検出できるようにする
      await nextTick()
      // 新しい condition オブジェクトを作成し、すべての子コンポーネントが変化を検出できるようにする
      const newCondition = { ...state.condition }
      state.condition = newCondition

      searchData(state.categoryArr)
    }

    // タブ名を取得する
    function getTabName() {
      const commonTabs = [
        {
          type: StatType.HOT_ITEM,
          name: $t('$stat_hotItem'),
          icon: 'fas fa-shopping-cart'
        },
        {
          type: StatType.SHOP,
          name: $t('$stat_hotShop'),
          icon: 'fas fa-store'
        }
      ]

      if (isTagGroup.value) {
        state.tabList = [
          {
            type: StatType.MAKER_SCALE,
            name: $t('$maker6'),
            icon: 'fas fa-chart-bar'
          },
          {
            type: StatType.MAKER_TREND,
            name: $t('$maker7'),
            icon: 'fas fa-chart-line'
          },
          ...commonTabs
        ]
      } else if (isTag.value) {
        state.tabList = [
          {
            type: StatType.HOT_ITEM,
            name: $t('$stat_hotItem'),
            icon: 'fas fa-shopping-cart',
            tooltip: true,
            msg: $t('$stat_hotItem_tooltip')
          },
          {
            type: StatType.SHOP,
            name: $t('$stat_hotShop'),
            icon: 'fas fa-store'
          }
        ]
      } else {
        state.tabList = [
          {
            type: StatType.SCALE,
            name: $t('$stat_shopScale'),
            icon: 'fas fa-chart-bar'
          },
          {
            type: StatType.TREND,
            name: $t('$stat_shopSituation'),
            icon: 'fas fa-chart-line'
          },
          {
            type: StatType.CATEGORY_PRICE,
            name: $t('$stat_shopPrice'),
            icon: 'fas fa-table'
          },
          state.market === 'amazon'
            ? {
                type: StatType.JAN_ASIN_HOT_ITEM,
                name: $t('$stat_asinHotItem'),
                icon: 'fa fa-fw fa-barcode',
                tooltip: true,
                msg: $t('$stat_asinHotItem_tooltip')
              }
            : {
                type: StatType.JAN_ASIN_HOT_ITEM,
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
      if (
        state.tab === StatType.HOT_ITEM ||
        state.tab === StatType.JAN_ASIN_HOT_ITEM
      ) {
        state.condition = {
          ...state.condition,
          price_start: state.condition.price_start,
          price_end: state.condition.price_end
        }
      }

      if (state.tab === StatType.HOT_ITEM) {
        nextTick(() => {
          state.hotItemRef.getData('')
        })
      } else if (state.tab === StatType.CATEGORY_PRICE) {
        nextTick(() => {
          state.priceRef.getData()
        })
      } else if (
        state.tab === StatType.JAN_ASIN_HOT_ITEM &&
        state.market === 'amazon'
      ) {
        nextTick(() => {
          state.asinItemRef.getData('')
        })
      } else if (
        state.tab === StatType.JAN_ASIN_HOT_ITEM &&
        (state.market === 'rakuten' || state.market === 'yahoo')
      ) {
        nextTick(() => {
          state.janItemRef.getData('')
        })
      } else if (state.tab === StatType.SCALE) {
        nextTick(() => {
          state.scaleRef.getData('')
        })
      } else if (state.tab === StatType.TREND) {
        nextTick(() => {
          state.trendRef.getData('')
        })
      } else if (
        state.tab === StatType.SHOP &&
        (state.market === 'rakuten' ||
          state.market === 'yahoo' ||
          state.market === 'amazon')
      ) {
        nextTick(() => {
          state.hotShopRef.getData('')
        })
      } else if (state.tab === StatType.MAKER_SCALE) {
        nextTick(() => {
          state.makerScaleRef.getData('')
        })
      } else if (state.tab === StatType.MAKER_TREND) {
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

    function formatAiDateRange(start, end) {
      if (start && end) {
        return `${start}〜${end}`
      }
      if (start) {
        return `${start}〜`
      }
      if (end) {
        return `〜${end}`
      }
      return '期間未指定'
    }

    function buildAiGenrePath(arr = []) {
      if (!arr?.length) {
        return '全ジャンル'
      }
      const titles = arr
        .map((item) => item?.title)
        .filter((title) => Boolean(title))

      if (!titles.length) {
        return '全ジャンル'
      }

      const isAllGenreLabel = /^(すべてのジャンル|全てのジャンル|全ジャンル)$/
      const displayTitles =
        titles.length > 1 && isAllGenreLabel.test(titles[0])
          ? titles.slice(1)
          : titles

      return displayTitles.join(' > ')
    }

    function updateAiDisplayContext(categoryArr) {
      const effectiveCategoryArr = categoryArr || state.categoryArr || []
      const genrePath = buildAiGenrePath(effectiveCategoryArr)
      const dateRange = formatAiDateRange(
        state.condition.date_start,
        state.condition.date_end
      )
      state.aiDisplayContextText = `${genrePath} | ${dateRange}`
      state.aiDisplayContextVersion += 1
    }

    function searchData(categoryArr) {
      switchTabForTagSearch()
      normalizeCategoryPriceStart()
      saveConditionList(state.condition, key.value)
      // 現在のセッション条件も保存（タブ複製時に使用）
      try {
        localStorage.setItem(
          currentSessionKey.value,
          JSON.stringify(state.condition)
        )
        // categoryArrも保存
        if (categoryArr && categoryArr.length > 0) {
          localStorage.setItem(
            currentSessionCategoryArrKey.value,
            JSON.stringify(categoryArr)
          )
        } else if (state.categoryArr && state.categoryArr.length > 0) {
          localStorage.setItem(
            currentSessionCategoryArrKey.value,
            JSON.stringify(state.categoryArr)
          )
        }
      } catch (e) {
        console.warn('Failed to save current session condition', e)
      }
      getTabName()
      getCategoryListArr(categoryArr)
      getTagBreadcrumb()
      updateAiDisplayContext(categoryArr)
      geTabData()
    }

    function getAllAuth(auth) {
      return store.getters['example/getAllAuth'](auth)
    }

    function changeCid(param) {
      state.condition.tag_group_id = null
      state.condition.tag_id = null
      state.condition.tagInfo = {}

      state.condition.cid_path = param.cid_path

      const newCategoryArr = []
      for (const item of state.categoryArr) {
        newCategoryArr.push(item)
        if (item.unique_key === param.unique_key) {
          break
        }
      }
      state.categoryArr = newCategoryArr
      searchData(newCategoryArr)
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
      searchData()
    }

    function changeTabFromShopToScale(shopInfo) {
      state.entSearchConditionPanelRef.state.shop_title = shopInfo.shop_title
      state.entSearchConditionPanelRef.state.unique_shop_code =
        shopInfo.unique_shop_code
      switchTab(StatType.SCALE)
    }

    function changeBreadcrumb(categoryArr) {
      getCategoryListArr(categoryArr)
    }

    const allCategoryClickAble = computed(() => {
      if (getAllAuth('AllCategory')) {
        return 1
      } else {
        return 2
      }
    })

    function handleUpdateCategoryArr(arr) {
      state.categoryArr = arr
    }

    function initializeMonthOption(monthOption) {
      state.monthOption = monthOption
    }

    // 子コンポーネントからのイベントでフラグをtrueし、検索前に条件を設定する
    function handleisSetPanelCondition() {
      isDoneSetPanelCondition.value = true
    }
    function resetIsDoneSetPanelCondition() {
      isDoneSetPanelCondition.value = false
    }

    function updateAlgorithm(val) {
      state.condition.algorithm = val
    }

    function handleComparisonActivated(params) {
      // 検索条件を更新する
      setCondition(params)
    }

    // PDF文件名生成
    const pdfFilename = computed(() => {
      const mallName =
        state.market.charAt(0).toUpperCase() + state.market.slice(1)
      const functionName = '業種分析(Enterprise)'
      const currentTab = state.tabList.find((tab) => tab.type === state.tab)
      const tabName = currentTab ? currentTab.name : 'Unknown'
      const dateStr = new Date().toISOString().split('T')[0].replace(/-/g, '')
      return `${mallName}_${functionName}_${tabName}_${dateStr}`
    })

    const pdfFeatureName = computed(() => {
      const functionName = '業種分析(Enterprise)'
      const currentTab = state.tabList.find((tab) => tab.type === state.tab)
      const tabName = currentTab ? currentTab.name : 'Unknown'
      return `${functionName}_${tabName}`
    })

    const langStore = useStore()
    langStore.watch(
      (state) => langStore.state.lang.language,
      (newValue, oldValue) => {
        getTabName()
        getCategoryListArr(state.categoryArr)
      },
      {
        deep: true
      }
    )

    return {
      ...toRefs(state),
      StatType,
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
      persistReloadRef,
      allCategoryClickAble,
      refresh,
      handleOpenDialog,
      handleUpdateCategoryArr,
      initializeMenuData,
      getInitialGenreData,
      getInitialTagData,
      initializeMonthOption,
      setCondition,
      handleisSetPanelCondition,
      updateAlgorithm,
      handleComparisonActivated,
      pdfFilename,
      pdfFeatureName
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

.left-content {
  &__title {
    &.header {
      align-items: center;
      background-image: linear-gradient(
        to right bottom,
        #116bdb 0%,
        #0d54ac 100%
      );
      background-repeat: repeat-x;
      border-radius: 8px 8px 0 0;
      box-sizing: border-box;
      display: flex;
      height: 52px;

      .category-search {
        color: white;
        font-size: 18px;
        font-weight: 500;
        margin: 0;
        margin-left: 10px;
        position: relative;
        top: 1px;

        i {
          margin-right: -5px;
        }
      }

      .button-group {
        margin-right: 10px;
      }
    }
  }
}

.custom-radio {
  margin-right: 10px;
}

.stat-tab-content {
  align-items: center;
  display: flex;
  flex-wrap: wrap-reverse;
  gap: 8px 12px;
  justify-content: space-between;
  line-height: 44px;
}

.stat-tab-content > .b-flex {
  flex: 0 0 auto;
  flex-wrap: nowrap;
  min-width: max-content;
  white-space: nowrap;
}

.stat-tab-content > :last-child {
  flex: 0 0 auto;
  margin-left: auto;
}

.right-content {
  align-items: flex-start;
  display: flex;
  gap: 16px;
}

.stat-main {
  flex: 1;
  min-width: 0;
  position: relative;
}

@media (width <= 1100px) {
  .right-content {
    align-items: stretch;
    flex-direction: column;
  }

  .stat-main {
    width: 100%;
  }
}

@media (width >= 1px) {
  .left-content {
    &__title {
      &.header {
        height: 42px;

        .category-search {
          font-size: 16px;
          margin-left: 5px;
          top: 0;

          i {
            font-size: 16px;
            margin-right: -4px;
          }
        }

        .button-group {
          margin-right: 5px;
        }
      }
    }
  }
}

.pdf-export-container {
  display: flex;
  height: 0;
  justify-content: flex-end;
  pointer-events: none;
  position: sticky;
  top: 110px;
  z-index: 20;
}

.pdf-export-container :deep(.pdf-export-container-wrapper) {
  pointer-events: auto;
  transform: translateY(-20px);

  --pdf-tooltip-offset-y: 20px;
}
</style>
