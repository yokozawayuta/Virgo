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
      <div class="tab-content" v-if="tabList.length > 0">
        <div class="mainBox">
          <div class="frame-title">
            <ConditionFrame icon="fas fa-sliders-h">
              <el-row>
                <el-col :span="3" style="min-width: 150px">
                  <div class="search-condition">
                    <span class="dateRange">{{ $t('$trend_index16') }}</span>
                    <DateRange
                      :vertical="true"
                      v-model:startMonth="dateStart"
                      v-model:endMonth="dateEnd"
                      :monthArr="monthOption"
                    />
                  </div>
                </el-col>
                <el-col
                  :span="3"
                  style="min-width: 180px"
                  v-if="
                    !(tab === '2' && isSimple) &&
                    !(tab === '2' && isTagGroup) &&
                    !(tab === '1' && isTagGroup)
                  "
                >
                  <NStatSelect
                    class="select-sales"
                    :title="$t('$trend_index17')"
                    size="2"
                    v-model="condition.show_type"
                    :dataList="showList"
                    Id="showListId"
                  ></NStatSelect>
                </el-col>
              </el-row>
              <div class="search-btn">
                <span @click="searchData('')">{{ $t('$stat_search') }}</span>
              </div>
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

import { getDateRange as getDateRangeApi } from 'src/api/stat.js'
import { $t } from 'src/boot/i18n'
import store from 'src/store/index.js'
import { getMonthsInRange } from 'src/util/date.js'

import ConditionFrame from 'src/components/ConditionFrame.vue'
import DateRange from 'src/components/DateRange'
import NStatSelect from 'src/components/NStatSelect.vue'
import Tooltip from 'src/components/Tooltip.vue'

import LeftCondition from '../component/LeftCondition.vue'
import SimpleHotItem from '../simpleHotItem.vue'
import MakerScale from './scale/MakerScaleIndex'
import Scale from './scale/ScaleIndex'
import HotShop from './shop/ShopIndex'
import MakerTrend from './trend/MakerTrendIndex'
import Trend from './trend/TrendIndex'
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
    DateRange,
    NStatSelect
  },
  setup() {
    const route = useRouter()
    const state = reactive({
      conditionRef: null,
      dateStart: '',
      dateEnd: '',
      scaleRef: null,
      hotItemRef: null,
      hotShopRef: null,
      trendRef: null,
      breadCrumb: [],
      market: route.currentRoute.value.query?.Cpage || 'rakuten',
      tab: route.currentRoute.value.query?.type || '1',
      tabList: [],
      condition: {
        show_type: 'sales'
      },
      monthOption: [],
      showList: []
    })
    state.showList = computed(() => {
      if (state.tab === '5' || state.tab === '4') {
        return [
          {
            value: 'sales',
            label: $t('$trend_index10')
          },
          {
            value: 'num',
            label: $t('$trend_index11')
          }
        ]
      } else {
        return [
          {
            value: 'sales',
            label: $t('$trend_table4')
          },
          {
            value: 'num',
            label: $t('$trend_table8')
          }
        ]
      }
    })
    const isSimple = store.getters['example/getAllAuthPro'](
      'StatSimpleController'
    )
    state.condition.product_type = 'pro'
    if (route.currentRoute.value.query?.cid_path) {
      state.condition.cid_path = decodeURIComponent(
        route.currentRoute.value.query.cid_path
      )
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
    function switchTab(type) {
      state.tab = type
      state.condition.show_type = 'sales'
      state.dateStart = state.condition.date_start
      state.dateEnd = state.condition.date_end
      searchData()
      route.push({
        name: 'stat',
        query: { type: state.tab, Cpage: state.market }
      })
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
        state.tab = '1'
      } else if (isTag.value) {
        state.tab = '5'
      }
      if (a === 0) {
        await getDateRange()
      }
      a++
      searchData($event)
    }
    function searchData(categoryArr) {
      state.condition.date_start = state.dateStart
      state.condition.date_end = state.dateEnd
      if (isTagGroup.value) {
        state.tabList = [
          { type: '1', name: $t('$maker6'), icon: 'far fa-dot-circle' },
          { type: '2', name: $t('$maker7'), icon: 'fas fa-chart-line' },
          { type: '5', name: $t('$stat_hotItem'), icon: 'fas fa-cube' },
          { type: '4', name: $t('$stat_hotShop'), icon: 'fas fa-shopping-cart' }
        ]
      } else if (isTag.value) {
        state.tabList = [
          {
            type: '5',
            name: $t('$stat_hotItem'),
            icon: 'fas fa-cube',
            tootip: true,
            msg: $t('$stat_hotItem_tootip')
          },
          { type: '4', name: $t('$stat_hotShop'), icon: 'fas fa-shopping-cart' }
        ]
      } else {
        state.tabList = [
          { type: '1', name: $t('$stat_shopScale'), icon: 'far fa-dot-circle' },
          {
            type: '2',
            name: $t('$stat_shopSituation'),
            icon: 'fas fa-chart-line'
          },
          { type: '5', name: $t('$stat_hotItem'), icon: 'fas fa-cube' },
          { type: '4', name: $t('$stat_hotShop'), icon: 'fas fa-shopping-cart' }
        ]
        if (isSimple) {
          state.tabList.splice(0, 1)
          if (state.tab === '1') {
            state.tab = '2'
          }
        }
      }
      getCategoryListArr(categoryArr)
      if (state.tab === '5') {
        nextTick(() => {
          state.hotItemRef.getDate('')
        })
      } else if (state.tab === '1') {
        nextTick(async () => {
          if (state.scaleRef?.conditionFinish) {
            state.scaleRef.getData()
          } else {
            state.scaleRef.getData()
          }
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
        state.condition.cid_path = param.cid_path
        state.conditionRef.setCurrentKey(null)
        Object.keys(state.conditionRef.treeRef.store.nodesMap).forEach(
          (key) => {
            state.conditionRef.treeRef.store.nodesMap[key].expanded = false
          }
        )
        searchData([param])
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
      await getDateRangeApi({
        market: state.condition?.market || 'rakuten'
      }).then((res) => {
        if (res.data.code === 20000) {
          const startMonth = new Date(res.data.data.startMonth)
          const endMonth = new Date(res.data.data.endMonth)
          state.monthOption = getMonthsInRange(startMonth, endMonth)
          if (state.monthOption.length >= 2) {
            state.condition.date_start =
              state.monthOption[state.monthOption.length - 2]
            state.condition.date_end =
              state.monthOption[state.monthOption.length - 1]
          } else if (state.monthOption.length >= 1) {
            state.condition.date_start =
              state.monthOption[state.monthOption.length - 1]
            state.condition.date_end =
              state.monthOption[state.monthOption.length - 1]
          }
          state.dateStart = state.condition.date_start
          state.dateEnd = state.condition.date_end
          state.conditionFinish = true
        }
      })
    }

    function changeBreadcrumb(categoryArr) {
      getCategoryListArr(categoryArr)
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
      changeBreadcrumb
    }
  }
}
</script>
<style scoped lang="scss">
.content {
  display: flex;
  flex-flow: row nowrap;
  align-items: stretch;
  justify-content: center;

  .left-content {
    width: 285px;
    margin: 0 15px 0 0;
    .category-search {
      color: #777;
      font-size: 18px;
      margin: 26px 0 10px 0;
    }
  }
  .right-content {
    width: 0;
    flex: 1;
    min-height: 766px;
  }
}
.tab-content {
  min-height: 666px;
  background: #ffffff;
  box-shadow: 0 2px 3px rgba(0, 0, 0, 0.15);
  padding: 20px;
}
.blue {
  color: #337ab7;
  text-decoration: none;
}
.blue:hover {
  text-decoration: underline;
  cursor: pointer;
}
.dateRange {
  display: flex;
  justify-content: center;
  font-size: 12px;
  font-weight: 700;

  margin-bottom: 0px;
  color: rgba(0, 0, 0, 0.4);
}
.el-col {
  padding: 0 15px;
}
</style>
