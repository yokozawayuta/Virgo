<template>
  <div class="main-content">
    <div class="left-content">
      <p class="category-search">
        <i class="fa fa-fw fa-search"></i>
        {{ $t('$stat_show_category') }}
      </p>
      <LeftCondition
        :market="market"
        type="pro"
        v-model="condition"
        ref="conditionRef"
        @search="getReload"
        @addTagBreadcrumb="addTagBreadcrumb"
        @changeBreadcrumb="changeBreadcrumb"
      ></LeftCondition>
    </div>
    <div class="right-content">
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
          <SeatchCoditionFrame>
            <div class="search-condition-frame">
              <Toggle>
                <template #title>基本項目</template>
                <template #content>
                  <div>
                    <div class="grid-container">
                      <div class="grid-item-flex">
                        <label for="genre">ジャンル</label>
                        <NestedDropDownMenu :menuData="menuData" />
                      </div>
                      <div class="grid-item-flex">
                        <label for="start-date">開始期間</label>
                        <NSelect
                          v-model="condition.date_start"
                          :options="monthOption"
                        />
                      </div>
                      <div class="grid-item">
                        <SearchableDropdownTree />
                      </div>
                      <div class="grid-item-flex">
                        <label for="end-date">終了期間</label>
                        <NSelect
                          v-model="condition.date_end"
                          :options="monthOption"
                        />
                      </div>
                      <div
                        class="grid-item grid-item-column-1"
                        style="grid-column: 1"
                      >
                        <div class="grid-item-flex-end">
                          <el-switch
                            size="small"
                            active-text=""
                            inactive-text=""
                          />
                          <div>削除ジャンルを表示</div>
                        </div>
                      </div>
                      <div class="grid-item-flex grid-item-column-1">
                        <label for="tag-info">タグ情報</label>
                        <NSelect />
                      </div>
                      <div class="grid-item-flex-end grid-item-column-1">
                        選択解除
                      </div>
                    </div>
                  </div>
                </template>
              </Toggle>
              <Toggle>
                <template #title>詳細条件</template>
                <template #content>
                  <div class="grid-container">
                    <div
                      class="grid-item-flex"
                      style="justify-content: space-between"
                    >
                      <div>
                        <label>推測アルゴリズム</label>
                      </div>
                      <div>
                        <el-radio-group v-model="condition.show_type">
                          <el-radio label="sales" />
                          <el-radio label="sales" />
                        </el-radio-group>
                      </div>
                    </div>
                  </div>
                </template>
              </Toggle>
            </div>
          </SeatchCoditionFrame>
          <div class="frame-title">
            <ConditionFrame icon="fas fa-sliders-h">
              <ProTopCondition
                v-if="conditionFinish"
                :isSimple="isSimple"
                :isTagGroup="isTagGroup"
                :tab="tab"
                :monthOption="monthOption"
                :condition="condition"
                ref="TopconditionRef"
                @changeCondition="changeCondition"
                @fixShowType="fixShowType"
              ></ProTopCondition>
            </ConditionFrame>
          </div>
          <div>
            <template v-if="isTagGroup">
              <MakerScale
                v-if="tab === '1' && !isTag"
                :condition="condition"
                @research="handleResearch"
                ref="scaleRef"
                :isSimple="isSimple"
              ></MakerScale>
              <MakerTrend
                v-if="tab === '2' && !isTag"
                :condition="condition"
                :isSimple="isSimple"
                ref="trendRef"
              ></MakerTrend>
            </template>
            <template v-else>
              <Scale
                v-if="tab === '1' && !isTag && !isSimple"
                :condition="condition"
                @research="handleResearch"
                ref="scaleRef"
                :isSimple="isSimple"
              ></Scale>
              <Trend
                v-if="tab === '2' && !isTag"
                :condition="condition"
                :isSimple="isSimple"
                ref="trendRef"
              ></Trend>
            </template>
            <HotShop
              v-if="tab === '4'"
              :condition="condition"
              :isTag="isTag"
              :isSimple="isSimple"
              ref="hotShopRef"
            ></HotShop>
            <SimpleHotItem
              v-if="tab === '5'"
              :condition="condition"
              system="pro"
              ref="hotItemRef"
            ></SimpleHotItem>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
<script>
import { reactive, toRefs, computed, nextTick } from 'vue'
import { useRouter } from 'vue-router'

import { cloneDeep, isEqual } from 'lodash'

import NSelect from 'src/components/form/NSelect.vue'

import LeftCondition from '../component/LeftCondition.vue'
import ProTopCondition from '../component/ProTopCondition.vue'
import SeatchCoditionFrame from '../component/SearchConditonFrame.vue'
import SelectedModeRadio, {
  RADIO_PLAN_MAP
} from '../component/SelectedModeRadio.vue'
import SimpleHotItem from '../simpleHotItem.vue'
import Scale from './scale/ScaleIndex'
import HotShop from './shop/ShopIndex'
import Trend from './trend/TrendIndex'

import { getDateRange as getDateRangeApi } from '@/api/stat.js'
import { $t } from '@/boot/i18n'
import ConditionFrame from '@/components/ConditionFrame.vue'
import NestedDropDownMenu from '@/components/NestedDropdownMenu/index.vue'
import SearchableDropdownTree from '@/components/SearchableDropdownTree/index.vue'
import Toggle from '@/components/Toggle.vue'
import Tooltip from '@/components/Tooltip.vue'
import MakerScale from '@/components/pages/stat/scale/MakerScaleIndex'
import MakerTrend from '@/components/pages/stat/trend/MakerTrendIndex'
import store from '@/store/index.js'
import { getMonthsInRange } from '@/util/date.js'

export default {
  components: {
    LeftCondition,
    Tooltip,
    Trend,
    HotShop,
    Scale,
    MakerScale,
    MakerTrend,
    SimpleHotItem,
    ConditionFrame,
    ProTopCondition,
    SelectedModeRadio,
    SeatchCoditionFrame,
    NSelect,
    NestedDropDownMenu,
    SearchableDropdownTree,
    Toggle
  },
  setup() {
    const router = useRouter()
    const state = reactive({
      conditionFinish: false,
      conditionRef: null,
      TopconditionRef: null,
      scaleRef: null,
      hotItemRef: null,
      hotShopRef: null,
      trendRef: null,
      breadCrumb: [],
      market: router.currentRoute.value.query?.Cpage || 'rakuten',
      tab: router.currentRoute.value.query?.type || '1',
      tabList: [],
      condition: {
        show_type: 'sales'
      },
      monthOption: [],
      selectedPlan: RADIO_PLAN_MAP.pro,
      menuData: ['test', 'test2']
    })

    const list = localStorage.getItem(state.market + 'proSearchCondition')
      ? JSON.parse(localStorage.getItem(state.market + 'proSearchCondition'))
      : []
    if (list.length > 0) {
      state.condition = list[list.length - 1]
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
      state.condition.date_start = params.date_start
      state.condition.date_end = params.date_end
      state.condition.show_type = params.show_type
      searchData()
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
        state.TopconditionRef.searchData()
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
        if (state.tab !== '4' && state.tab !== '5') {
          state.tab = '5'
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
            type: '1',
            name: $t('$maker6'),
            icon: 'fas fa-chart-bar'
          },
          {
            type: '2',
            name: $t('$maker7'),
            icon: 'fas fa-chart-line'
          },
          {
            type: '5',
            name: $t('$stat_hotItem'),
            icon: 'fas fa-shopping-cart'
          },
          {
            type: '4',
            name: $t('$stat_hotShop'),
            icon: 'fas fa-store'
          }
        ]
      } else if (isTag.value) {
        state.tabList = [
          {
            type: '5',
            name: $t('$stat_hotItem'),
            icon: 'fas fa-shopping-cart',
            tooltip: true,
            msg: $t('$stat_hotItem_tooltip')
          },
          {
            type: '4',
            name: $t('$stat_hotShop'),
            icon: 'fas fa-store'
          }
        ]
      } else {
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
          },
          {
            type: '5',
            name: $t('$stat_hotItem'),
            icon: 'fas fa-shopping-cart'
          },
          {
            type: '4',
            name: $t('$stat_hotShop'),
            icon: 'fas fa-store'
          }
        ]
        if (isSimple) {
          state.tabList.splice(0, 1)
          if (state.tab === '1') {
            state.tab = '2'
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
      if (state.tab === '5') {
        nextTick(() => {
          state.hotItemRef.getDate('')
        })
      } else if (state.tab === '1') {
        nextTick(() => {
          state.scaleRef.getData()
        })
      } else if (state.tab === '2') {
        nextTick(async () => {
          if (state.trendRef?.conditionFinish) {
            state.trendRef.getData()
          } else {
            state.trendRef.getData()
          }
        })
      } else if (state.tab === '4') {
        nextTick(async () => {
          if (state.hotShopRef?.conditionFinish) {
            state.hotShopRef.getData()
          } else {
            state.hotShopRef.getData()
          }
        })
      }
    }
    const isTag = computed(() => {
      return state.condition.tag_id
    })

    const isTagGroup = computed(() => {
      return state.condition.tag_group_id
    })

    async function changeCid(param) {
      if (!param.unique_key) {
        // state.condition.cid_path = param.cid_path
        // state.conditionRef.setCurrentKey(null)
        // Object.keys(state.conditionRef.treeRef.store.nodesMap).forEach(
        //   (key) => {
        //     state.conditionRef.treeRef.store.nodesMap[key].expanded = false
        //   }
        // )
        // searchData([param])
        state.conditionRef.clickAll()
        state.tab = '1'
        if (isSimple) {
          state.tab = '2'
        }
        router.push({
          name: 'stat',
          query: {
            ...router.currentRoute.value.query,
            ...{ type: state.tab }
          }
        })
      } else {
        const data = state.conditionRef.getCurrentNode(param.unique_key).data
        const node = state.conditionRef.getCurrentNode(param.unique_key)
        await state.conditionRef.loadChildTree(data, node)
        state.conditionRef.handleNodeClick(data, node)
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
      state.conditionFinish = true
    }

    function changeBreadcrumb(categoryArr) {
      getCategoryListArr(categoryArr)
    }

    function fixShowType(type) {
      state.condition.show_type = type
    }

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
      fixShowType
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

  .left-content {
    margin: 0 15px 0 0;
    width: 285px;

    .category-search {
      color: #777;
      font-size: 18px;
      margin: 26px 0 10px;
    }
  }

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

.search-condition-frame {
  padding: 20px;
}

.grid-container {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  // grid-template-columns: 2fr 2fr 1fr 1fr; /* 1列目: 1fr, 2列目: 2fr */
  gap: 10px;
}

.grid-item {
  text-align: center;
}

.grid-item-flex {
  display: flex;
  justify-content: space-between;
  gap: 10px;
  align-items: center;
}

.grid-item-flex-end {
  display: flex;
  gap: 10px;
  justify-content: flex-end;
  align-items: center;
}

.grid-item-column-1 {
  grid-column: 1;
}

.grid-item-flex label {
  font-weight: bold;
}

.grid-item input {
  width: 100%;
  padding: 5px;
  box-sizing: border-box;
}
</style>
