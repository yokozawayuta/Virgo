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
</template>
<script>
import { reactive, toRefs, computed, nextTick } from 'vue'
import { useRouter } from 'vue-router'

import { $t } from 'src/boot/i18n'
import store from 'src/store/index.js'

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
    SimpleHotItem
  },
  setup() {
    const route = useRouter()
    const state = reactive({
      conditionRef: null,
      scaleRef: null,
      hotItemRef: null,
      hotShopRef: null,
      trendRef: null,
      breadCrumb: [],
      market: route.currentRoute.value.query?.Cpage || 'rakuten',
      tab: route.currentRoute.value.query?.type || '1',
      tabList: [],
      condition: {}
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
    function getReload($event) {
      if (isTagGroup.value) {
        state.tab = '1'
      } else if (isTag.value) {
        state.tab = '5'
      }
      searchData($event)
    }
    function searchData(categoryArr) {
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
            await state.scaleRef.getDateRange()
            state.scaleRef.getData()
          }
        })
      } else if (state.tab === '2') {
        nextTick(async () => {
          if (state.trendRef?.conditionFinish) {
            state.trendRef.getData()
          } else {
            await state.trendRef.getDateRange()
            state.trendRef.getData()
          }
        })
      } else if (state.tab === '4') {
        nextTick(async () => {
          if (state.hotShopRef?.conditionFinish) {
            state.hotShopRef.getData()
          } else {
            await state.hotShopRef.getDateRange()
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

    function changeCid(param) {
      state.condition.cid_path = param.cid_path
      state.conditionRef.setCurrentKey(param.unique_key)
      if (param.unique_key) {
        state.conditionRef.handleNodeClick(
          state.conditionRef.getCurrentNode(param.unique_key).data,
          state.conditionRef.getCurrentNode(param.unique_key)
        )
      } else {
        searchData([param])
      }
      route.push({
        name: 'stat',
        query: {
          type: state.tab,
          Cpage: state.market,
          cid_path: param.cid_path
        }
      })
    }

    function clickBreadcrumbTag(param) {
      if (param.type !== 'tag') {
        state.condition.tag_group_id = param.tgId
        delete state.condition.tag_id
        searchData()
        const index = state.breadCrumb.length - 2
        state.breadCrumb.splice(index, 1)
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
</style>
