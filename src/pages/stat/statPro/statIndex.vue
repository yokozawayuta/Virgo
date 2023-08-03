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
          <a :href="item.url">{{ item.name }}</a>
          <Tooltip v-if="item.tootip" :msg="item.msg"></Tooltip>
        </div>
      </div>
      <div class="tab-content" v-if="tabList.length > 0">
        <div class="mainBox">
          <div class="frame-title">
            <ConditionFrame icon="fas fa-sliders-h">
              <ProTopCondition
                v-if="conditionFinish"
                :isSimple="isSimple"
                :isTagGroup="isTagGroup"
                :tab="tab"
                :monthOption="monthOption"
                :condition="condition"
                @changeCondition="changeCondition"
                @searchData="getReload"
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
import {
  reactive,
  toRefs,
  computed,
  nextTick,
  ref,
  onMounted,
  onUnmounted
} from 'vue'
import { useRouter } from 'vue-router'

import { isEqual } from 'lodash'

import { getDateRange as getDateRangeApi } from 'src/api/stat.js'
import { $t } from 'src/boot/i18n'
import store from 'src/store/index.js'
import { getMonthsInRange } from 'src/util/date.js'

import ConditionFrame from 'src/components/ConditionFrame.vue'
import Tooltip from 'src/components/Tooltip.vue'

import LeftCondition from '../component/LeftCondition.vue'
import ProTopCondition from '../component/ProTopCondition.vue'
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
    ProTopCondition
  },
  setup() {
    const route = useRouter()
    const state = reactive({
      conditionFinish: false,
      conditionRef: null,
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
      monthOption: []
    })
    const list = localStorage.getItem(state.market + 'proSearchCondition')
      ? JSON.parse(localStorage.getItem(state.market + 'proSearchCondition'))
      : []
    if (list.length > 0) {
      state.condition = list[list.length - 1]
    }
    if (state.condition?.tagInfo?.type === 'tag_group_id') {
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
    } else if (state.condition?.tagInfo?.type === 'tag_id') {
      const breadCrumbParams = [
        {
          type: 'tagGroup',
          value: state.condition?.tagInfo?.tgId,
          tgId: state.condition?.tagInfo?.tgId,
          tgLabel: state.condition?.tagInfo?.tgLabel,
          tLabel: '',
          tId: ''
        },
        {
          type: 'tag',
          tId: state.condition?.tagInfo?.tId,
          tLabel: state.condition?.tagInfo?.tLabel
        }
      ]
      addTagBreadcrumb(breadCrumbParams)
    }

    const isSimple = store.getters['example/getAllAuthPro'](
      'StatSimpleController'
    )
    state.condition.product_type = 'pro'
    if (route.currentRoute.value.query?.cid_path) {
      state.condition.cid_path = decodeURIComponent(
        route.currentRoute.value.query.cid_path
      )
    }
    function changeCondition(params) {
      state.condition.date_start = params.date_start
      state.condition.date_end = params.date_end
      state.condition.show_type = params.show_type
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
    const keyDownKey = ref(0)
    const keyDown = (e) => {
      keyDownKey.value = e.keyCode
    }
    onMounted(() => {
      window.addEventListener('keydown', keyDown)
    })
    onUnmounted(() => {
      window.removeEventListener('keydown', keyDown, false)
    })
    function switchTab(type) {
      state.tab = type
      searchData()
      if (keyDownKey.value === 17) {
        window.open(
          `${process.env.BASEURL}/v/statPro?Cpage=${
            route.query?.Cpage || 'rakuten'
          }&type=1`,
          '_blank'
        )
      } else {
        route.push({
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
            icon: 'far fa-dot-circle',
            url: `${process.env.BASEURL}/v/statPro?Cpage=${
              route.query?.Cpage || 'rakuten'
            }&type=1`
          },
          {
            type: '2',
            name: $t('$maker7'),
            icon: 'fas fa-chart-line',
            url: `${process.env.BASEURL}/v/statPro?Cpage=${
              route.query?.Cpage || 'rakuten'
            }&type=2`
          },
          {
            type: '5',
            name: $t('$stat_hotItem'),
            icon: 'fas fa-cube',
            url: `${process.env.BASEURL}/v/statPro?Cpage=${
              route.query?.Cpage || 'rakuten'
            }&type=5`
          },
          {
            type: '4',
            name: $t('$stat_hotShop'),
            icon: 'fas fa-shopping-cart',
            url: `${process.env.BASEURL}/v/statPro?Cpage=${
              route.query?.Cpage || 'rakuten'
            }&type=4`
          }
        ]
      } else if (isTag.value) {
        state.tabList = [
          {
            type: '5',
            name: $t('$stat_hotItem'),
            icon: 'fas fa-cube',
            tootip: true,
            msg: $t('$stat_hotItem_tootip'),
            url: `${process.env.BASEURL}/v/statPro?Cpage=${
              route.query?.Cpage || 'rakuten'
            }&type=5`
          },
          {
            type: '4',
            name: $t('$stat_hotShop'),
            icon: 'fas fa-shopping-cart',
            url: `${process.env.BASEURL}/v/statPro?Cpage=${
              route.query?.Cpage || 'rakuten'
            }&type=4`
          }
        ]
      } else {
        state.tabList = [
          {
            type: '1',
            name: $t('$stat_shopScale'),
            icon: 'far fa-dot-circle',
            url: `${process.env.BASEURL}/v/statPro?Cpage=${
              route.query?.Cpage || 'rakuten'
            }&type=1`
          },
          {
            type: '2',
            name: $t('$stat_shopSituation'),
            icon: 'fas fa-chart-line',
            url: `${process.env.BASEURL}/v/statPro?Cpage=${
              route.query?.Cpage || 'rakuten'
            }&type=2`
          },
          {
            type: '5',
            name: $t('$stat_hotItem'),
            icon: 'fas fa-cube',
            url: `${process.env.BASEURL}/v/statPro?Cpage=${
              route.query?.Cpage || 'rakuten'
            }&type=5`
          },
          {
            type: '4',
            name: $t('$stat_hotShop'),
            icon: 'fas fa-shopping-cart',
            url: `${process.env.BASEURL}/v/statPro?Cpage=${
              route.query?.Cpage || 'rakuten'
            }&type=4`
          }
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
      if (!localStorage.getItem('stat-DataRange')) {
        const { data } = await getDateRangeApi({
          market: state.condition?.market || 'rakuten'
        })
        state.monthOption = getMonthsInRange(
          data.data.startMonth,
          data.data.endMonth
        )
        const startMonth = new Date(data.data.startMonth)
        const endMonth = new Date(data.data.endMonth)
        state.monthOption = getMonthsInRange(startMonth, endMonth)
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
        state.conditionFinish = true
      } else {
        const date = JSON.parse(localStorage.getItem('stat-DataRange'))
        state.monthOption = getMonthsInRange(date.startMonth, date.endMonth)
        if (state.monthOption.length >= 3) {
          state.condition.date_start =
            state.monthOption[state.monthOption.length - 3]
          state.condition.date_end =
            state.monthOption[state.monthOption.length - 1]
        } else if (state.monthOption.length >= 1) {
          state.condition.date_start = state.monthOption[0]
          state.condition.date_end =
            state.monthOption[state.monthOption.length - 1]
        }
        state.conditionFinish = true
      }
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
      changeBreadcrumb,
      changeCondition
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
</style>
