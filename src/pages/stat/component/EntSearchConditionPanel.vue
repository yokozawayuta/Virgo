<template>
  <SearchConditonFrame
    @onSearch="handleSearch"
    @onReset="handleClear"
    :showSaveLoadButtons="true"
    :condition="state"
    :saveDatas="saveDatas"
    :breadCrumb="breadCrumb"
    @saveCondition="saveCondition"
    @updateCondition="updateCondition"
    @updateSaveData="updateSaveData"
    @deleteSaveData="deleteSaveData"
    @loadSaveData="loadSaveData"
  >
    <div class="condition-flex">
      <div class="condition-col">
        <EntSearchConditionBasic
          :condition="state"
          :market="market"
          :tab="localTab"
          :genreMenuData="genreMenuData"
          :initialGenreData="genreData"
          :initialTagData="tagData"
          :monthList="monthList"
          @onChangeBasicState="handleChangeBasicState"
          @onMonthlyReset="handleMonthlyReset"
          ref="basicRef"
          @onComparisonActivated="handleComparisonActivated"
        />
      </div>
      <div class="condition-col">
        <EntSearchConditionFilter
          :tab="localTab"
          :condition="condition"
          :priceMaxDisabled="priceMaxDisabled"
          :entConditionPanelPriceEnd="price_end"
          :authVisibleMap="authVisibleMap"
          :market="market"
          @onChangeFilterState="handleChangeFilterState"
        />
      </div>
    </div>

    <EntSearchConditionDetail
      :market="market"
      :tab="localTab"
      :condition="condition"
      :price_start="price_start"
      :price_end="price_end"
      :entConditionPanelDifferPrice="differ_price"
      @onChangeDetailState="handleChangeDetailState"
      @onChangePriceMaxDisabled="handleChangePriceMaxDisabled"
      @onCulculatePriceEnd="handleCalculatePriceEnd"
      :keywordList="keywordList"
      @onChangeKeywordList="handleChangeKeywordList"
      :initAlgorithm="algorithm"
    />
  </SearchConditonFrame>
</template>
<script>
import { reactive, toRefs, watch, onMounted, ref } from 'vue'

import dayjs from 'dayjs'
import customParseFormat from 'dayjs/plugin/customParseFormat'
import { ElMessage } from 'element-plus'
import { cloneDeep } from 'lodash'

import EntSearchConditionBasic from '../component/EntSearchConditionBasic.vue'
import EntSearchConditionDetail from '../component/EntSearchConditionDetail.vue'
import EntSearchConditionFilter from '../component/EntSearchConditionFilter.vue'
import SearchConditonFrame from '../component/SearchConditonFrame.vue'
import { StatType } from '../statType'

import { getDefaultMaxPrice } from '@/api/stat.js'
import { $t } from '@/boot/i18n'
import store from '@/store/index.js'
import {
  saveSearchCondition,
  syncLocalStorage,
  loadLocalStorage,
  checkLoadDataUtil,
  updateConditionUtil,
  getDefaultCalculation
} from '@/util/'

dayjs.extend(customParseFormat)

export default {
  name: 'EntSearchConditionPanel',
  components: {
    SearchConditonFrame,
    EntSearchConditionFilter,
    EntSearchConditionDetail,
    EntSearchConditionBasic
  },
  props: {
    tab: {
      type: String,
      default: () => StatType.CATEGORY_PRICE
    },
    condition: {
      type: Object,
      default: () => ({})
    },
    authVisibleMap: {
      type: Object,
      default: () => ({})
    },
    market: {
      type: String,
      default: 'rakuten'
    },
    genreMenuData: {
      type: Array,
      default: () => []
    },
    initialGenreData: {
      type: Object,
      default: () => null
    },
    groupType: {
      type: String,
      default: 'maker'
    },
    monthList: {
      type: Array,
      default: () => []
    },
    initialTagData: {
      type: Object,
      default: () => null
    },
    breadCrumb: {
      type: Array,
      default: () => []
    }
  },

  emits: [
    'saveCondition',
    'updateCondition',
    'updateSaveData',
    'deleteSaveData',
    'loadSaveData',
    'setCondition',
    'setPanelConditionBeforeSearch',
    'updateAlgorithm',
    'changeCondition',
    'comparisonActivated'
  ],
  setup(props, { emit }) {
    const localTab = ref(props.tab)

    watch(
      () => props.tab,
      (newTab) => {
        localTab.value = newTab
      }
    )

    function getInitialState() {
      // store または localStorage から現在のアルゴリズム値を取得
      let currentAlgorithm = ''
      if (props.market) {
        // 对于 amazon 市场，统一使用 amazontree 作为 store 键
        const market = props.market === 'amazon' ? 'amazontree' : props.market
        currentAlgorithm = store.state.example.calculation[market] || ''

        // store に値がない場合、localStorage から取得を試行
        if (!currentAlgorithm) {
          const keyMap = {
            rakuten: 'rCalculation',
            yahoo: 'yCalculation',
            amazon: 'aCalculation',
            amazontree: 'aCalculation',
            amazonNet: 'aCalculation'
          }
          const localStorageKey = keyMap[market]
          if (localStorageKey) {
            currentAlgorithm = localStorage.getItem(localStorageKey) || ''
          }
        }
      }

      return {
        // ent/indexのパラメータ
        market: props.market,
        // condition.group_type を優先し、なければ groupType prop を使用
        group_type: cloneDeep(props.condition.group_type) || cloneDeep(props.groupType) || 'maker',

        // 基本項目のパラメータ
        date_type: props.condition.date_type,
        date_start: cloneDeep(props.condition.date_start),
        date_end: cloneDeep(props.condition.date_end),
        monthList: cloneDeep(props.monthList),
        genreData: cloneDeep(props.initialGenreData),
        show_type: cloneDeep(props.condition.show_type) || 'sales',
        tagData: cloneDeep(props.initialTagData),
        segment_type: cloneDeep(props.condition.segment_type) || 'category',
        price_segment_num: cloneDeep(props.condition.price_segment_num) || 10,
        isComparisonActive:
          cloneDeep(props.condition.isComparisonActive) || false,

        // フィルタのパラメータ
        maker_title: cloneDeep(props.condition.maker_title),
        shop_title: cloneDeep(props.condition.shop_title),
        unique_shop_code: cloneDeep(props.condition.unique_shop_code),
        brand_title: cloneDeep(props.condition.brand_title),
        brand_id: cloneDeep(props.condition.brand_id),
        // price_start と price_end は condition から読み込む
        // price_start が 0 の場合は 0 を保持し、undefined/null の場合のみ空文字を使用
        price_start: props.condition.price_start !== undefined && props.condition.price_start !== null
          ? cloneDeep(props.condition.price_start)
          : '',
        price_end: cloneDeep(props.condition.price_end),
        gender: cloneDeep(props.condition.gender),
        priceMaxDisabled: false,

        // 詳細条件のパラメータ
        show_num: cloneDeep(props.condition.show_num) || 10,
        cutType: cloneDeep(props.condition.cutType) || '0',
        differ_num: cloneDeep(props.condition.differ_num) || 10,
        differ_price: cloneDeep(props.condition.differ_price),
        // other_price は other_price または include_threshold_statistics から読み込む（互換性のため）
        other_price: props.condition.other_price !== undefined && props.condition.other_price !== null
          ? cloneDeep(props.condition.other_price)
          : (props.condition.include_threshold_statistics !== undefined && props.condition.include_threshold_statistics !== null
            ? cloneDeep(props.condition.include_threshold_statistics)
            : 1),
        is_include_others: props.condition.is_include_others !== undefined && props.condition.is_include_others !== null
          ? cloneDeep(props.condition.is_include_others)
          : 1,
        algorithm: currentAlgorithm,
        keywordList: [],

        // クリック判別用
        isSearchButtonClicked: false,
        // 週次から月次に戻った時の判定
        isWeekToMonth: false
      }
    }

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

    const state = reactive(getInitialState(props))
    const saveDatas = ref([])
    const basicRef = ref()

    watch(
      () => props.initialGenreData,
      (newGenreData) => {
        state.genreData = newGenreData
        // genreData.value に genreArr をフィルタリングする
        if (state.genreArr && Array.isArray(state.genreArr)) {
          if (!newGenreData || !newGenreData.value) {
            // genreData が null の場合、cid_path が空の要素のみを残す
            state.genreArr = state.genreArr.filter(item => !item.cid_path || item.cid_path === '')
          } else {
            // genreData.value の長さに基づいてフィルタリング
            const valueLength = newGenreData.value.length
            state.genreArr = state.genreArr.filter(item => {
              return !item.cid_path || item.cid_path.length <= valueLength
            })
          }
        }
      }
    )
    watch(
      () => props.initialTagData,
      (newTagData) => {
        state.tagData = newTagData
      }
    )

    function handleChangeBasicState(val) {
      state.date_type = val.date_type
      state.date_start = val.date_start
      state.date_end = val.date_end
      state.genreData = val.genreData
      state.genreArr = val.genreArr
      state.show_type = val.show_type
      state.segment_type = val.segment_type
      state.group_type = val.group_type
      state.tagData = val.tagData
      state.price_segment_num = val.price_segment_num
      state.isComparisonActive = val.isComparisonActive
      state.isWeekToMonth = val.isWeekToMonth
      emit('setCondition', state)
    }

    function handleComparisonActivated(val) {
      // state を更新する
      handleChangeBasicState(val)
      // 親コンポーネントに comparisonActivated イベントを発行する
      emit('comparisonActivated', state)
    }

    function handleChangeFilterState(val) {
      state.maker_title = val.maker_title
      state.shop_title = val.shop_title
      state.unique_shop_code = val.unique_shop_code
      state.brand_title = val.brand_title
      state.brand_id = val.brand_id
      state.price_start = val.price_start
      state.price_end = val.price_end
      state.gender = val.gender
    }

    function handleChangeDetailState(val) {
      if (
        props.tab === StatType.JAN_ASIN_HOT_ITEM ||
        props.tab === StatType.SHOP ||
        props.tab === StatType.HOT_ITEM
      ) {
        state.sort_type = val.sort_type
        state.keyword = val.keyword
      }

      if (props.tab === StatType.CATEGORY_PRICE) {
        state.show_num = val.show_num
        state.cutType = val.cutType
        state.differ_num = val.differ_num
        state.differ_price = val.differ_price
        state.other_price = val.other_price
        state.is_include_others = val.is_include_others
      }

      state.algorithm = val.algorithm
      // すぐに store と localStorage を更新
      reflectAlgorithmToStore()
      emit('updateAlgorithm', val.algorithm)
    }

    function handleChangePriceMaxDisabled(val) {
      state.priceMaxDisabled = val
    }

    function handleCalculatePriceEnd(val) {
      state.price_end = val
    }

    function reflectAlgorithmToStore() {
      // 对于 amazon 市场，统一使用 amazontree 作为 store 键
      const market = props.market === 'amazon' ? 'amazontree' : props.market
      store.commit('example/setCalculation', {
        market,
        calculation: state.algorithm
      })
    }

    const saveCondition = (name, description, categoryName) => {
      const currentSaveDatas = loadLocalStorage(state.market) ?? []
      const storeCalculation =
        store.state.example.calculation[state.market] || ''
      saveDatas.value = saveSearchCondition(
        name,
        description,
        state,
        currentSaveDatas,
        storeCalculation,
        categoryName
      )
      syncLocalStorage(saveDatas.value, state.market)
    }

    // dateTypeを変えた瞬間は、stateの初期化が乱発するので、少し待つ
    const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
    // index 内部からの参照
    const updateCondition = async (saveData) => {
      Object.assign(state, updateConditionUtil(state, saveData))
      const map = {
        week_a: 1,
        week_b: 2,
        month: 30
      }
      const num = map[saveData.date_type] || map.month
      await basicRef.value.handlePeriodTypeChange(num)
      await sleep(100)
      handleSearch()
    }

    // SaveLoadResetCondition からの emit
    const updateSaveData = (newData) => {
      saveDatas.value = newData
      syncLocalStorage(saveDatas.value, state.market)
    }

    // SaveLoadResetCondition からの emit
    const deleteSaveData = (index) => {
      if (index === null) {
        // index: 0 は使います
        return
      }
      saveDatas.value.splice(index, 1)
      syncLocalStorage(saveDatas.value, state.market)
    }

    // SaveLoadResetCondition からの emit
    const loadSaveData = (index) => {
      const data = saveDatas.value[index].saveData
      const checkedData = checkLoadDataUtil(data)
      updateCondition(checkedData)
      store.commit('example/setCalculation', {
        market: state.market,
        calculation: checkedData?.storeCalculation ?? ''
      })
    }

    function handleChangeKeywordList(val) {
      state.keywordList = val
    }

    function saveKeywordListToLocalStorage() {
      if (
        props.tab === StatType.JAN_ASIN_HOT_ITEM ||
        props.tab === StatType.HOT_ITEM
      ) {
        if (state.keyword && state.keyword.key !== '') {
          const keywordList =
            JSON.parse(localStorage.getItem('keyWordList')) || []
          if (keywordList.length < 1) {
            keywordList.unshift(state.keyword)
          } else {
            let flag = true
            keywordList.forEach((item) => {
              if (item.key === state.keyword.key) {
                flag = false
              }
            })
            if (flag) {
              keywordList.unshift(state.keyword)
            }
          }
          keywordList.forEach((item, index) => {
            if (item.key === '') {
              keywordList.splice(index, 1)
            }
          })
          localStorage.setItem('keyWordList', JSON.stringify(keywordList))
          state.keywordList = keywordList
        }
      }
    }

    function handleSearch() {
      state.isSearchButtonClicked = true
      const {
        date_start: dateStart,
        date_end: dateEnd,
        date_type: dateType
      } = state
      const fmt = dateType === DATE.MONTH ? 'YYYY-MM' : 'YYYY-MM-DD'
      const start = dayjs(dateStart, fmt, true)
      const end = dayjs(dateEnd, fmt, true)
      if (!start.isValid() || !end.isValid() || !end.isSameOrAfter(start)) {
        ElMessage.error($t('$invalidPeriod') + ':' + dateStart + '~' + dateEnd)
        return
      }

      reflectAlgorithmToStore()
      saveKeywordListToLocalStorage()
      emit('changeCondition', state)
    }

    function handleMonthlyReset() {
      state.isSearchButtonClicked = false
      state.date_start = props.monthList.at(-1)
      state.date_end = props.monthList.at(-1)
      state.date_type = 'month'
    }

    function handleReset() {
      const initialState = getInitialState()
      Object.assign(state, initialState)

      handleChangeKeywordList(
        JSON.parse(localStorage.getItem('keyWordList')) || []
      )
    }

    //  初期検索時にent/indexへ検索条件を送るための関数
    async function initConditionBeforeSearch() {
      state.isSearchButtonClicked = false
      emit('setCondition', state)
    }

    function normalizeDate(raw, dateType, pos) {
      if (!raw) {
        return ''
      }

      const parsed = dayjs(raw)
      if (!parsed.isValid()) {
        return ''
      }

      if (dateType === DATE.MONTH) {
        if (/^\d{4}-\d{2}$/.test(raw)) {
          return raw
        }
        if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
          return dayjs(raw, 'YYYY-MM-DD').format('YYYY-MM')
        }
        return raw
      }
      if (dateType === DATE.WEEK_A || dateType === DATE.WEEK_B) {
        if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
          return raw
        }

        if (/^\d{4}-\d{2}$/.test(raw)) {
          const d = dayjs(raw, 'YYYY-MM')
          return pos === 'start'
            ? d.startOf('month').format('YYYY-MM-DD')
            : d.endOf('month').format('YYYY-MM-DD')
        }
      }
      if (!dateType) {
        return ''
      }
      if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
        return raw
      }
      if (/^\d{4}-\d{2}$/.test(raw)) {
        const d = dayjs(raw, 'YYYY-MM')
        return pos === 'start'
          ? d.startOf('month').format('YYYY-MM-DD')
          : d.endOf('month').format('YYYY-MM-DD')
      }
      return ''
    }

    const rawDateStart = state.date_start
    const rawDateEnd = state.date_end
    // 価格の初期値を取得して検索を実行する
    async function getDefaultPrice(flag) {
      try {
        const {
          market: originalMarket,
          cid_path: cidPath,
          cutType,
          date_type: dateType,
          differ_num: differNum,
          gender,
          group_type: groupType,
          is_include_others: includeOthers,
          other_price: otherPrice,
          price_segment_num: priceSegmentNum,
          product_type: productType,
          segment_type: segmentType,
          show_num: showNum,
          tagInfo,
          tag_group_id: tagGroupId,
          tag_id: tagId
        } = props.condition

        const apiDateStart = normalizeDate(rawDateStart, dateType, 'start')
        const apiDateEnd = normalizeDate(rawDateEnd, dateType, 'end')

        const params = {
          date_start: apiDateStart,
          date_end: apiDateEnd,
          market: originalMarket === 'amazon' ? 'amazontree' : originalMarket,
          calculation: state.algorithm,
          price_start: state.price_start ?? '',
          price_end: state.price_end ?? '',
          cid_path: cidPath,
          cutType,
          date_type: dateType,
          differ_num: differNum,
          gender,
          group_type: groupType,
          is_include_others: includeOthers,
          other_price: otherPrice,
          price_segment_num: priceSegmentNum,
          product_type: productType,
          segment_type: segmentType,
          show_num: showNum,
          show_type: state.show_type,
          tagInfo,
          tag_group_id: tagGroupId,
          tag_id: tagId
        }

        const res = await getDefaultMaxPrice(params)

        if (res.data.code === 20000) {
          state.price_start = 0
          state.price_end = Number(res.data.data.max_price)
          const computedPrice = Math.floor((state.price_end || 0) / 1000) * 100
          state.differ_price = computedPrice > 100 ? computedPrice : 100
        }
      } catch (error) {
        ElMessage({
          showClose: true,
          message: $t('$stat_network_error'),
          type: 'error',
          duration: 0
        })
      }
    }

    //  初期検索時にconditonをent/indexへ送る
    onMounted(async () => {
      if (props.tab === '7') {
        // tab复制时，如果已经有价格值，则不重置
        // price_end 有值说明已经设置过价格，不应该重置
        const hasExistingPrice = props.condition.price_end !== undefined &&
                                 props.condition.price_end !== null &&
                                 props.condition.price_end !== ''
        if (!hasExistingPrice) {
          await getDefaultPrice()
        }
      }
      saveDatas.value = loadLocalStorage(state.market) ?? []
      initConditionBeforeSearch()

      handleChangeKeywordList(
        JSON.parse(localStorage.getItem('keyWordList')) || []
      )
      emit('setPanelConditionBeforeSearch')
    })

    watch(
      () => props.tab,
      async (newVal, oldVal) => {
        if (newVal === StatType.CATEGORY_PRICE) {
          await getDefaultPrice()
        }
        if (oldVal === StatType.CATEGORY_PRICE) {
          state.price_start = ''
          state.price_end = ''
        }
        initConditionBeforeSearch()
        emit('setPanelConditionBeforeSearch')
      }
    )

    watch(
      () => [state.date_start, state.date_end, state.date_type],
      ([newStart, newEnd, newType], [oldStart, oldEnd, oldType]) => {
        if (
          newType === 'month' &&
          newStart !== '' &&
          newEnd !== '' &&
          (newStart !== oldStart || newEnd !== oldEnd)
        ) {
          handleSearch()
        }
      }
    )

    watch(
      () => props.condition.segment_type,
      (newVal) => {
        if (newVal !== undefined) {
          state.segment_type = newVal
        }
      }
    )

    watch(
      () => [props.condition.brand_id, props.condition.brand_title],
      ([newBrandId, newBrandTitle]) => {
        if (newBrandId !== undefined && newBrandTitle !== undefined) {
          state.brand_id = newBrandId
          state.brand_title = newBrandTitle
        }
      }
    )

    watch(
      () => [props.condition.maker_title],
      ([newMakerTitle]) => {
        if (newMakerTitle !== undefined) {
          state.maker_title = newMakerTitle
        }
      }
    )

    watch(
      () => props.condition.group_type,
      (newVal) => {
        if (newVal !== undefined) {
          state.group_type = newVal
        }
      }
    )

    watch(
      () => props.condition.price_start,
      (newVal) => {
        if (newVal !== undefined && newVal !== null) {
          state.price_start = newVal
        } else if (newVal === null || newVal === undefined) {
          // null または undefined の場合は空文字に設定
          state.price_start = ''
        }
      }
    )

    watch(
      () => props.condition.price_end,
      (newVal) => {
        if (newVal !== undefined) {
          state.price_end = newVal
        }
      }
    )

    watch(
      () => props.condition.other_price,
      (newVal) => {
        if (newVal !== undefined && newVal !== null) {
          state.other_price = newVal
        }
      }
    )

    watch(
      () => props.condition.include_threshold_statistics,
      (newVal) => {
        // 互換性のため、include_threshold_statistics も監視
        if (newVal !== undefined && newVal !== null && state.other_price === 1) {
          state.other_price = newVal
        }
      }
    )

    watch(
      () => props.condition.is_include_others,
      (newVal) => {
        if (newVal !== undefined && newVal !== null) {
          state.is_include_others = newVal
        }
      }
    )

    async function handleClear() {
      // 状況によっては、フリーズするため。
      if (state.isWeekToMonth) {
        window.location.reload()
      }
      // 基本項目のパラメータをクリア
      state.date_type = DATE.MONTH
      basicRef.value.handlePeriodTypeChange(30)
      state.genreData = null
      state.genreArr = [
        { cid_path: '', unique_key: '', title: $t('$condition5') }
      ]
      state.show_type = 'sales'
      state.segment_type = 'category'
      state.price_segment_num = 10
      state.tagData = null

      // フィルタのパラメータをクリア
      state.maker_title = ''
      state.shop_title = ''
      state.unique_shop_code = ''
      state.brand_title = ''
      state.brand_id = ''
      state.price_start = ''
      state.price_end = ''
      state.gender = ''
      state.priceMaxDisabled = false

      // 詳細条件のパラメータをクリア
      state.sort_type = 'total'
      state.keyword = {
        key: '',
        value: {
          have: '',
          all: '',
          or: '',
          not: ''
        }
      }
      state.makerDisplayNum = 10
      state.cutType = '0'
      state.differ_num = 10
      state.other_price = 1
      state.is_include_others = 1
      state.algorithm = getDefaultCalculation(props.market)

      // max_price, differ_priceを初期化
      if (props.tab === StatType.CATEGORY_PRICE) {
        await getDefaultPrice(true)
      }

      emit('setCondition', state)
    }

    return {
      state,
      ...toRefs(state),
      localTab,
      saveDatas,
      handleChangeBasicState,
      handleComparisonActivated,
      handleChangeFilterState,
      handleChangeDetailState,
      handleSearch,
      handleMonthlyReset,
      handleReset,
      handleChangePriceMaxDisabled,
      handleCalculatePriceEnd,
      saveCondition,
      updateCondition,
      updateSaveData,
      deleteSaveData,
      loadSaveData,
      handleChangeKeywordList,
      handleClear,
      basicRef
    }
  }
}
</script>

<style scoped>
.condition-flex {
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
  min-width: 0;
}

.condition-col {
  flex: 1 1 520px;
  max-width: 100%;
  min-width: 0;
}
</style>
