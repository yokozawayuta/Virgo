<template>
  <div class="shop-content">
    <div>
      <div class="shop-breadCrumb">
        <template v-for="(item, index) in breadCrumb" :key="index">
          <span class="split" v-if="index !== 0">></span>
          <span
            :class="item.path ? 'shop-hover-underline' : ''"
            @click="item.path ? goToPath(item.path, item.cid_path) : ''"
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
          @click="switchTab(item.path)"
        >
          <i :class="item.icon"></i>
          {{ item.name }}
          <Tooltip v-if="item.tootip" :msg="item.msg"></Tooltip>
        </div>
      </div>
      <div class="shop-condition-content">
        <ShopItems v-if="tab === '4'"></ShopItems>
        <ShopTrend v-if="tab === '1'"></ShopTrend>
        <StrategyCompare
          v-if="tab === '3'"
          @setbreadCrumb="
            (arr) => {
              addBreadCrumbByEmit(arr, 'strategyCompare')
            }
          "
        ></StrategyCompare>
        <CategoryCompare v-if="tab === '2'"></CategoryCompare>
      </div>
    </div>
  </div>
</template>
<script>
import { reactive, toRefs, watch } from 'vue'
import { useRouter } from 'vue-router'

import { $t } from 'boot/i18n.js'

import { getAllParentTitle } from 'src/api/genre'
import router from 'src/router/index.js'
import { filterParams } from 'src/util/diff'

import CategoryCompare from './categoryCompare/Index'
import ShopItems from './shopItems.vue'
import ShopTrend from './shopTrend/Index'
import StrategyCompare from './strategyCompare/Index'
export default {
  components: { ShopItems, ShopTrend, StrategyCompare, CategoryCompare },
  name: 'shopCompare',
  setup() {
    const route = useRouter()
    const state = reactive({
      market: route.currentRoute.value.query?.Cpage || 'rakuten',
      cid_path: route.currentRoute.value.query.cid_path
        ? decodeURIComponent(route.currentRoute.value.query.cid_path)
        : '',
      shopName: '',
      tab: route.currentRoute.value.name || 'shopItems',
      date_start: route.currentRoute.value.query?.date_start || '',
      date_end: route.currentRoute.value.query?.date_end || '',
      shopId: '',
      breadCrumb: [],
      type: '1',
      tabList: [
        { type: '1', name: $t('$shop_shop_compare'), path: 'shopTrend' },
        {
          type: '2',
          name: $t('$shop_category_compare'),
          path: 'categoryCompare'
        },
        {
          type: '3',
          name: $t('$shop_strategy_compare'),
          path: 'strategyCompare'
        },
        { type: '4', name: $t('$itemAll'), path: 'shopItems' }
      ]
    })

    if (state.market === 'amazon') {
      state.tabList.splice(1, 3)
    }

    watch(
      () => route.currentRoute.value.path,
      (newVal, oldval) => {
        state.breadCrumb = []
        state.breadCrumb.push(
          {
            title: state.market.replace(
              state.market[0],
              state.market[0].toUpperCase()
            )
          },
          { title: $t('$shopAnalysis') },
          { title: $t('$shop_all'), path: 'shopList' }
        )
        let path = ''
        if (route.currentRoute.value.path.indexOf('/shopItems') > -1) {
          state.tab = '4'
          path = 'shopItems'
          state.breadCrumb.push({ title: $t('$itemAll') })
        } else if (route.currentRoute.value.path.indexOf('/shopTrend') > -1) {
          state.tab = '1'
          path = 'shopTrend'
          state.breadCrumb.push({ title: $t('$shop_shop_compare') })
        } else if (
          route.currentRoute.value.path.indexOf('/categoryCompare') > -1
        ) {
          state.tab = '2'
          path = 'categoryCompare'
          state.breadCrumb.push({ title: $t('$shop_category_compare') })
        } else if (
          route.currentRoute.value.path.indexOf('/strategyCompare') > -1
        ) {
          state.tab = '3'
          path = 'strategyCompare'
          state.breadCrumb.push({ title: $t('$shop_strategy_compare') })
        } else {
          state.tab = '1'
          path = 'shopTrend'
          state.breadCrumb.push({ title: $t('$ShopSituation') })
        }
        if (state.tab !== '1' && state.cid_path) {
          getParent(path)
        }
      },
      {
        deep: true,
        immediate: true
      }
    )
    function addBreadCrumb(arr, path) {
      arr.forEach((item) => {
        state.breadCrumb.push({
          title: item.cid_path_title,
          cid_path: item.cid_path,
          path
        })
      })
    }

    function getParent(path) {
      const params = {
        market: state.market,
        cid_path: state.cid_path
      }
      getAllParentTitle(params).then((res) => {
        if (res.data.code === 20000) {
          res.data.data.list.forEach((item) => {
            state.breadCrumb.push({
              title: item.cid_path_title,
              cid_path: item.cid_path,
              path
            })
          })
        }
      })
    }
    function goToPath(type, code) {
      router.push({
        name: type,
        query: filterParams({
          Cpage: state.market,
          cid_path: code ? encodeURIComponent(code) : ''
        })
      })
    }
    function switchTab(path) {
      if (path === 'shopTrend') {
        router.push({ name: path, query: { Cpage: state.market } })
      } else if (path === 'categoryCompare' || path === 'strategyCompare') {
        router.push({
          name: path,
          query: filterParams({
            Cpage: state.market,
            date_start: state.date_start,
            date_end: state.date_end,
            cid_path: encodeURIComponent(state.cid_path)
          })
        })
      } else {
        router.push({
          name: path,
          query: filterParams({
            Cpage: state.market,
            cid_path: encodeURIComponent(state.cid_path)
          })
        })
      }
    }
    return {
      ...toRefs(state),
      switchTab,
      goToPath,
      addBreadCrumb
    }
  }
}
</script>
<style lang="scss" scoped>
.content {
  min-height: 500px;
  background: #ffffff;
  border: 1px solid #cccccc;
  padding: 20px;
}

.mainBox {
  border: 1px solid transparent;
  padding: 20px 10px 60px;
  background: white;
  box-shadow: 0 2px 3px rgb(0 0 0 / 15%);
}
</style>
