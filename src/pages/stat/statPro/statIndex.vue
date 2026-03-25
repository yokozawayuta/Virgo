<template>
  <div class="main-content">
    <ConditionInitializer
      :market="market"
      type="pro"
      v-model="condition"
      :categoryArr="categoryArr"
      ref="conditionRef"
      @search="getReload"
      @addTagBreadcrumb="addTagBreadcrumb"
      @changeBreadcrumb="changeBreadcrumb"
      @onUpdateCategoryArr="handleUpdateCategoryArr"
      @initializeMenuData="initializeMenuData"
    />
    <div class="right-content">
      <div class="stat-main">
        <!-- PDFエクスポートボタン -->
        <div class="pdf-export-container">
          <PdfExportButton
            target-selector=".main-content"
            :filename="pdfFilename"
            :include-csv="true"
          />
        </div>
        <div class="stat-breadCrumb">
          <template v-for="(item, index) in breadCrumb" :key="index">
            <span class="split" v-if="index !== 0">></span>
            <span
              :class="
                index > 1 && index < breadCrumb.length - 1 && item.type !== 'tag'
                  ? 'blue'
                  : ''
              "
              @click="
                index > 1 && index < breadCrumb.length - 1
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
              @click="switchTab(item.type, $event)"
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
            <ProSearchConditionPanel
              v-if="conditionFinish"
              :condition="condition"
              :monthOption="monthOption"
              :genreMenuData="genreMenuData"
              @changeCondition="changeCondition"
              :initialGenreData="getInitialGenreData()"
              :initialTagData="getInitialTagData()"
              :tab="tab"
              :isSimple="isSimple"
              :categoryArr="categoryArr"
            />

            <div>
              <template v-if="isTagGroup">
                <MakerScale
                  v-if="tab === StatType.SCALE && !isTag"
                  :condition="condition"
                  @research="handleResearch"
                  ref="scaleRef"
                  :isSimple="isSimple"
                ></MakerScale>
                <MakerTrend
                  v-if="tab === StatType.TREND && !isTag"
                  :condition="condition"
                  :isSimple="isSimple"
                  ref="trendRef"
                ></MakerTrend>
              </template>
              <template v-else>
                <Scale
                  v-if="tab === StatType.SCALE && !isTag && !isSimple"
                  :condition="condition"
                  @research="handleResearch"
                  ref="scaleRef"
                  :isSimple="isSimple"
                ></Scale>
                <Trend
                  v-if="tab === StatType.TREND && !isTag"
                  :condition="condition"
                  :isSimple="isSimple"
                  ref="trendRef"
                ></Trend>
              </template>
              <HotShop
                v-if="tab === StatType.SHOP"
                :condition="condition"
                :isTag="isTag"
                :isSimple="isSimple"
                ref="hotShopRef"
              ></HotShop>
              <SimpleHotItem
                v-if="tab === StatType.HOT_ITEM"
                :condition="condition"
                system="pro"
                ref="hotItemRef"
              ></SimpleHotItem>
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
  </div>
</template>
<script>
import { reactive, toRefs, computed, nextTick, watch } from 'vue'
import { useRouter } from 'vue-router'

import { cloneDeep, isEqual } from 'lodash'

import ConditionInitializer from '../component/ConditionInitializer.vue'
import ProSearchConditionPanel from '../component/ProSearchConditionPanel.vue'
import SelectedModeRadio, {
  RADIO_PLAN_MAP
} from '../component/SelectedModeRadio.vue'
import SimpleHotItem from '../simpleHotItem.vue'
import { StatType } from '../statType'
import Scale from './scale/ScaleIndex'
import HotShop from './shop/ShopIndex'
import Trend from './trend/TrendIndex'

import { getDateRange as getDateRangeApi } from '@/api/stat.js'
import { $t } from '@/boot/i18n'
import AiAssistantPanel from '@/components/AiAssistantPanel.vue'
import PdfExportButton from '@/components/PdfExportButton.vue'
import Tooltip from '@/components/Tooltip.vue'
import MakerScale from '@/components/pages/stat/scale/MakerScaleIndex'
import MakerTrend from '@/components/pages/stat/trend/MakerTrendIndex'
import store from '@/store/index.js'
import { getMonthsInRange } from '@/util/date.js'

export default {
  components: {
    ConditionInitializer,
    ProSearchConditionPanel,
    Tooltip,
    Trend,
    HotShop,
    Scale,
    MakerScale,
    MakerTrend,
    SimpleHotItem,
    SelectedModeRadio,
    AiAssistantPanel,
    PdfExportButton
  },
  setup() {
    const router = useRouter()
    const state = reactive({
      conditionFinish: false,
      conditionRef: null,
      scaleRef: null,
      hotItemRef: null,
      hotShopRef: null,
      trendRef: null,
      breadCrumb: [],
      market: router.currentRoute.value.query?.Cpage || 'rakuten',
      tab: router.currentRoute.value.query?.type || StatType.SCALE,
      tabList: [],
      condition: {
        show_type: 'sales',
        cid_path: '',
        algorithm: '',
        keyword: {
          key: '',
          value: {
            alert: '',
            or: '',
            not: '',
            have: ''
          }
        }
      },
      monthOption: [],
      selectedPlan: RADIO_PLAN_MAP.pro,
      genreMenuData: [],
      categoryArr: [],
      aiDisplayContextText: '',
      aiDisplayContextVersion: 0
    })

    // アルゴリズム値を初期化
    const currentMarket =
      state.market === 'amazontree' ? 'amazon' : state.market
    let currentAlgorithm = store.state.example.calculation[currentMarket] || ''

    // storeに値がない場合、localStorageから取得を試行
    if (!currentAlgorithm) {
      const keyMap = {
        rakuten: 'rCalculation',
        yahoo: 'yCalculation',
        amazon: 'aCalculation',
        amazontree: 'aCalculation',
        amazonNet: 'aCalculation'
      }
      const localStorageKey = keyMap[currentMarket]
      if (localStorageKey) {
        currentAlgorithm = localStorage.getItem(localStorageKey) || ''
      }
    }

    state.condition.algorithm = currentAlgorithm

    watch(
      () => state.tab,
      () => {
        searchData(state.categoryArr)
      }
    )

    function handleUpdateCategoryArr(arr) {
      state.categoryArr = arr
    }

    const list = localStorage.getItem(state.market + 'proSearchCondition')
      ? JSON.parse(localStorage.getItem(state.market + 'proSearchCondition'))
      : []
    if (list.length > 0) {
      state.condition = list[list.length - 1]
      // アルゴリズム値が存在することを確認
      if (!state.condition.algorithm) {
        state.condition.algorithm = currentAlgorithm
      }
    }
    if (router.currentRoute.value.query?.date_start) {
      state.condition.date_start = cloneDeep(
        router.currentRoute.value.query?.date_start
      )
    }
    if (router.currentRoute.value.query?.date_end) {
      state.condition.date_end = cloneDeep(
        router.currentRoute.value.query?.date_end
      )
    }
    const isSimple = store.getters['example/getAllAuth']('StatSimple')
    state.condition.product_type = 'pro'
    if (router.currentRoute.value.query?.cid_path) {
      if (
        state.condition.cid_path !== router.currentRoute.value.query.cid_path
      ) {
        state.condition.cid_path = decodeURIComponent(
          router.currentRoute.value.query.cid_path
        )
        state.condition.tagInfo = {}
        state.condition.tag_id = ''
        state.condition.tag_group_id = ''
      }
    }
    function changeCondition(params) {
      state.condition.date_start = params.startDate
      state.condition.date_end = params.endDate
      state.condition.cid_path = params.genreData?.value ?? ''
      state.categoryArr = params.genreArr
      state.condition.show_type = params.show_type

      // ソート順
      if (params.sort_type) {
        state.condition.sort_type = params.sort_type
      }

      // アルゴリズムパラメータを処理
      if (params.algorithm) {
        state.condition.algorithm = params.algorithm
      }

      // 検索オプション
      if (params.keyword) {
        state.condition.keyword = params.keyword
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

      searchData(params.genreArr)
    }

    function getCategoryListArr(arr) {
      if (arr?.length > 0) {
        state.breadCrumb = [
          {
            title: state.market.replace(
              state.market[0],
              state.market[0].toUpperCase()
            )
          },
          { title: $t('$stat_stat') }
        ]
        state.breadCrumb.push(...arr)
        state.tabList.forEach((item) => {
          if (item.type === state.tab) {
            state.breadCrumb.push({ title: item.name })
          }
        })
      } else {
        state.tabList.forEach((item) => {
          if (item.type === state.tab) {
            state.breadCrumb[state.breadCrumb.length - 1].title = item.name
          }
        })
      }
    }
    function switchTab(type, $event) {
      if ($event.ctrlKey || $event.metaKey) {
        window.open(
          `${process.env.BASEURL}/v/statPro?Cpage=${
            router.currentRoute.value.query?.Cpage || 'rakuten'
          }&type=${type}`
        )
      } else {
        state.tab = type
        router.push({
          name: 'stat',
          query: { type: state.tab, Cpage: state.market }
        })
      }
    }
    function handleResearch(params) {
      if (params.segmentType === 'category') {
        state.conditionRef.nextCid(params.info.cid_path)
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
      state.scaleRef.getData()
    }
    let a = 0
    async function getReload($event) {
      if (isTagGroup.value) {
        router.push({
          name: 'stat',
          query: {
            ...router.currentRoute.value.query,
            ...{ type: state.tab }
          }
        })
      } else if (isTag.value) {
        if (state.tab !== StatType.SHOP && state.tab !== StatType.HOT_ITEM) {
          state.tab = StatType.HOT_ITEM
        }
        router.push({
          name: 'stat',
          query: {
            ...router.currentRoute.value.query,
            ...{ type: state.tab }
          }
        })
      }
      if (a === 0) {
        await getDateRange()
      }
      a++
      searchData($event)
    }
    function searchData(categoryArr) {
      const conditionList = localStorage.getItem(
        state.market + 'proSearchCondition'
      )
        ? JSON.parse(localStorage.getItem(state.market + 'proSearchCondition'))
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
        state.market + 'proSearchCondition',
        JSON.stringify(conditionList)
      )
      if (isTagGroup.value) {
        state.tabList = [
          {
            type: StatType.SCALE,
            name: $t('$maker6'),
            icon: 'fas fa-chart-bar'
          },
          {
            type: StatType.TREND,
            name: $t('$maker7'),
            icon: 'fas fa-chart-line'
          }
        ]
      } else if (isTag.value) {
        state.tabList = [
          {
            type: StatType.SCALE,
            label: $t('$trend_index12')
          },
          {
            type: StatType.TREND,
            label: $t('$trend_index13')
          },
          {
            type: StatType.HOT_ITEM,
            label: $t('$trend_index15')
          },
          {
            type: StatType.SHOP,
            label: $t('$trend_index14')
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
        if (isSimple) {
          state.tabList.splice(0, 1)
          if (state.tab === StatType.SCALE) {
            state.tab = StatType.TREND
          }
          router.push({
            name: 'stat',
            query: {
              ...router.currentRoute.value.query,
              ...{ type: state.tab }
            }
          })
        }
      }
      getCategoryListArr(categoryArr)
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
      if (state.tab === StatType.HOT_ITEM) {
        nextTick(() => {
          state.hotItemRef.getDate('')
        })
      } else if (state.tab === StatType.SCALE) {
        nextTick(() => {
          state.scaleRef.getData()
        })
      } else if (state.tab === StatType.TREND) {
        nextTick(async () => {
          if (state.trendRef?.conditionFinish) {
            state.trendRef.getData()
          } else {
            state.trendRef.getData()
          }
        })
      } else if (state.tab === StatType.SHOP) {
        nextTick(async () => {
          if (state.hotShopRef?.conditionFinish) {
            state.hotShopRef.getData()
          } else {
            state.hotShopRef.getData()
          }
        })
      }

      updateAiDisplayContext(categoryArr)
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
    const isTag = computed(() => {
      return state.condition.tag_id
    })

    const isTagGroup = computed(() => {
      return state.condition.tag_group_id
    })

    async function changeCid(param) {
      state.condition.tag_group_id = null
      state.condition.tag_id = null
      state.condition.tagInfo = {}

      if (!param.unique_key) {
        state.conditionRef.clickAll()
        state.tab = StatType.SCALE
        if (isSimple) {
          state.tab = StatType.TREND
        }
        router.push({
          name: 'stat',
          query: {
            ...router.currentRoute.value.query,
            ...{ type: state.tab }
          }
        })
      } else {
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
    }

    function clickBreadcrumbTag(param) {
      if (param.type !== 'tag') {
        state.condition.tag_group_id = param.tgId
        delete state.condition.tag_id
        state.condition.tagInfo = {
          tgId: param.tgId,
          tgLabel: param.tgLabel,
          type: 'tag_group_id'
        }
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
    async function getDateRange() {
      if (!localStorage.getItem(state.market + '-stat-DateRange')) {
        const { data } = await getDateRangeApi({
          market: state.condition?.market || 'rakuten'
        })
        state.monthOption = getMonthsInRange(
          data.data.startMonth,
          data.data.endMonth
        )
        const obj = {
          startMonth: data.data.startMonth,
          endMonth: data.data.endMonth
        }
        localStorage.setItem(
          state.market + 'stat-DateRange',
          JSON.stringify(obj)
        )
      } else {
        const date = JSON.parse(
          localStorage.getItem(state.market + 'stat-DateRange')
        )
        state.monthOption = getMonthsInRange(date.startMonth, date.endMonth)
      }
      if (!state.condition.date_start || !state.condition.date_end) {
        if (state.monthOption.length >= 3) {
          state.condition.date_start =
            state.monthOption[state.monthOption.length - 3]
          state.condition.date_end =
            state.monthOption[state.monthOption.length - 1]
        } else {
          state.condition.date_start = state.monthOption[0]
          state.condition.date_end =
            state.monthOption[state.monthOption.length - 1]
        }
      }
      // ここで条件が更新されたことを通知する
      state.conditionFinish = true
    }

    function changeBreadcrumb(categoryArr) {
      getCategoryListArr(categoryArr)
    }

    function fixShowType(type) {
      state.condition.show_type = type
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
        isTagGroup: false
      }
    }

    // PDF文件名生成
    const pdfFilename = computed(() => {
      const mallName =
        state.market.charAt(0).toUpperCase() + state.market.slice(1)
      const functionName = '業種分析(Pro)'
      const currentTab = state.tabList.find((tab) => tab.type === state.tab)
      const tabName = currentTab ? currentTab.name : 'Unknown'
      const dateStr = new Date().toISOString().split('T')[0].replace(/-/g, '')
      return `${mallName}_${functionName}_${tabName}_${dateStr}`
    })

    return {
      ...toRefs(state),
      switchTab,
      handleResearch,
      searchData,
      getReload,
      isTag,
      isTagGroup,
      isSimple,
      changeCid,
      addTagBreadcrumb,
      clickBreadcrumb,
      changeBreadcrumb,
      changeCondition,
      fixShowType,
      initializeMenuData,
      handleUpdateCategoryArr,
      getInitialGenreData,
      getInitialTagData,
      pdfFilename,
      StatType
    }
  }
}
</script>
<style scoped lang="scss">
.content {
  align-items: stretch;
  display: flex;
  flex-flow: row nowrap;
  justify-content: center;

  .right-content {
    flex: 1;
    min-height: 766px;
    width: 0;
  }
}

.tab-content {
  background: #fff;
  box-shadow: 0 2px 3px rgb(0 0 0 / 15%);
  min-height: 666px;
  padding: 20px;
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

.blue {
  color: #337ab7;
  text-decoration: none;
}

.blue:hover {
  cursor: pointer;
  text-decoration: underline;
}

.dateRange {
  color: rgb(0 0 0 / 40%);
  display: flex;
  font-size: 12px;
  font-weight: 700;
  justify-content: center;
  margin-bottom: 0;
}

.el-col {
  padding: 0 15px;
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
