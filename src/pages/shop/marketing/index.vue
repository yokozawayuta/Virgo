<template>
  <div class="shop-content">
    <div>
      <div class="shop-breadCrumb ">
        <template v-for="(item, index) in breadCrumb" :key="index">
          <span class="split" v-if="index !== 0"> > </span>
          <span :class="item.path ? 'shop-hover-underline' : ''" @click="item.path ? goToPath(item.path) : ''">{{ item.title }}</span>
        </template>
      </div>
      <div class="b-flex stat-tab-content">
        <div v-for="item in tabList" :key="item.type" :class="[tab === item.type ? 'stat-tab-active' : '', 'stat-tab']" @click="switchTab(item)">
          <i :class="item.icon"></i>
          {{ item.name }}
          <Tooltip v-if="item.tootip" :msg="item.msg"></Tooltip>
        </div>
      </div>
      <div  class="shop-condition-content">
       <AnalysisItemList v-if="tab === '1'"></AnalysisItemList>
       <ShopAds v-if="tab === '2'" @addBreadCrumb="addBreadCrumb"></ShopAds>
       <ItemAds v-if="tab === '3'" @addBreadCrumb="addBreadCrumb"></ItemAds>
       <MarketTrack v-if="['4','5','7','6','8'].indexOf(tab) > -1 "></MarketTrack>
      </div>
    </div>
  </div>
</template>
<script>
import { useRouter } from 'vue-router'
import { reactive, toRefs, watch, provide, ref } from 'vue'
import { $t } from 'boot/i18n.js'
import router from 'src/router/index.js'
import AnalysisItemList from './AnalysisItemList.vue'
import MarketTrack from './marketTrack.vue'
import ShopAds from './shopAds/Index'
import ItemAds from './ItemAds/Index'
import { getShopTitle } from 'src/api/shop'
import { getItemInfo } from 'src/api/item'
import { filterParams } from 'src/util/diff'
export default {
  components: { AnalysisItemList, MarketTrack, ShopAds, ItemAds },
  setup() {
    const route = useRouter()
    const state = reactive({
      market: route.currentRoute.value.query?.Cpage || 'rakuten',
      tab: route.currentRoute.value.name || 'itemList',
      date: route.currentRoute.value.query.date || '',
      platform_shop_code: route.currentRoute.value.query.platform_shop_code ? decodeURIComponent(route.currentRoute.value.query.platform_shop_code) : '',
      unique_item_code: route.currentRoute.value.query.unique_item_code ? decodeURIComponent(route.currentRoute.value.query.unique_item_code) : '',
      shopId: '',
      breadCrumb: [],
      type: '1',
      tabList: [
        { type: '1', name: $t('$itemAdvertisement'), icon: 'fa fa-fw fa-cubes', path: 'AnalysisItemList' },
        { type: '2', name: $t('$shop_tableName9'), icon: 'fas fa-chart-line', path: 'AnalysisShopAd' },
        { type: '3', name: $t('$shop_item_ads'), icon: 'fa fa-fw fa-eye', path: 'AnalysisItemAd' },
        { type: '4', name: $t('$addChangeName'), icon: 'fa fa-fw fa-info-circle', path: 'marketTrack' },
        { type: '5', name: $t('$shop_tableName5'), icon: 'fa fa-fw fa-sitemap', path: 'marketTrack' },
        { type: '6', name: $t('$shop_tableName6'), icon: 'fa fa-fw fa-th', path: 'marketTrack' },
        { type: '7', name: $t('$shop_tableName10'), icon: 'fa fa-fw', path: 'marketTrack' },
        { type: '8', name: $t('$shop_tableName11'), icon: 'fa fa-fw', path: 'marketTrack' }
      ]
    })
    if (state.market === 'yahoo') {
      state.tabList.splice(7, 1)
    }
    const shopTitle = ref('')
    provide('shopTitle', shopTitle)
    watch(
      () => route.currentRoute.value.path,
      (newVal, oldval) => {
        state.breadCrumb = []
        state.breadCrumb.push({ title: state.market.replace(state.market[0], state.market[0].toUpperCase()) }, { title: $t('$shopAnalysis') }, { title: $t('$shop_all'), path: 'shopList' })
        if (route.currentRoute.value.path.indexOf('/AnalysisItemList') > -1) {
          state.tab = '1'
          state.breadCrumb.push({ title: state.date + '  ' + $t('$itemAdvertisement') })
        } else if (route.currentRoute.value.path.indexOf('/AnalysisShopAd') > -1) {
          state.tab = '2'
          state.breadCrumb.push({ title: state.date + '  ' + $t('$shop_tableName9') })
        } else if (route.currentRoute.value.path.indexOf('/AnalysisItemAd') > -1) {
          state.tab = '3'
          state.breadCrumb.push({ title: state.date + '  ' + $t('$shop_item_ads') })
        } else if (route.currentRoute.value.path.indexOf('/marketTrack') > -1) {
          let str = ''
          if (route.currentRoute.value.query.type === 'title') {
            state.tab = '4'
            str = $t('$addChangeName')
          } else if (route.currentRoute.value.query.type === 'price') {
            state.tab = '5'
            str = $t('$shop_tableName5')
          } else if (route.currentRoute.value.query.type === 'point') {
            state.tab = '6'
            str = $t('$shop_tableName6')
            if (route.currentRoute.value.query.is_superdeal * 1 > 0) {
              str = $t('$shop_tableName6') + '(' + $t('$shop_detail_17') + ')'
            }
          } else if (route.currentRoute.value.query.type === 'rank') {
            state.tab = '7'
            str = $t('$shop_tableName10')
          } else if (route.currentRoute.value.query.type === 'new_item') {
            state.tab = '8'
            str = $t('$shop_tableName11')
          }
          state.breadCrumb.push({ title: state.date + '  ' + str })
        }
      },
      {
        deep: true,
        immediate: true
      }
    )
    function getShopInfo() {
      const params = {
        market: state.market,
        platform_shop_code: state.platform_shop_code
      }
      getShopTitle(params).then(res => {
        if (res.data.code === 20000) {
          shopTitle.value = res.data.data.shop_title
          state.breadCrumb.splice(3, 0, { title: res.data.data.shop_title, path: 'list' })
          state.breadCrumb.splice(4, 0, { title: $t('$advertisementAnalysis'), path: 'AnalysisItemList' })
          if (state.unique_item_code) {
            getItemDetail()
          }
        }
      })
    }
    function getItemDetail() {
      const params = {
        market: state.market,
        unique_item_codes: [state.unique_item_code]
      }
      getItemInfo(params).then(res => {
        if (res.data.code === 20000) {
          state.breadCrumb.splice(5, 0, { title: res.data.data.list[0].item_title })
        }
      })
    }
    getShopInfo()
    function goToPath(path, code) {
      if (path === 'list') {
        router.push({ name: 'marketingList', query: filterParams({ Cpage: state.market, platform_shop_code: encodeURIComponent(state.platform_shop_code) }) })
      } else if (path === 'AnalysisItemList') {
        router.push({ name: 'analysis', query: filterParams({ Cpage: state.market, date: state.date, platform_shop_code: encodeURIComponent(state.platform_shop_code) }) })
      } else if (path === 'shopList') {
        router.push({ name: 'marketingList', query: { Cpage: state.market } })
      }
    }
    function switchTab(item) {
      if (item.path === 'marketTrack') {
        router.push({
          name: 'marketTrack',
          query: filterParams({
            Cpage: state.market,
            platform_shop_code: encodeURIComponent(state.platform_shop_code),
            date: state.date,
            type: item.type === '4' ? 'title' : item.type === '5' ? 'price' : item.type === '6' ? 'point' : item.type === '7' ? 'rank' : 'new_item'
          })
        })
      } else {
        router.push({ name: item.path, query: filterParams({ Cpage: state.market, platform_shop_code: encodeURIComponent(state.platform_shop_code), date: state.date }) })
      }
    }

    function addBreadCrumb(label) {
      if (state.breadCrumb.length === 7) {
        state.breadCrumb.pop()
      }
      state.breadCrumb.push({ title: label })
    }
    return {
      ...toRefs(state),
      goToPath,
      switchTab,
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
  padding:20px;
}

.mainBox {
  border: 1px solid transparent;
  padding: 20px 10px 60px;
  background: white;
  box-shadow: 0 2px 3px rgb(0 0 0 / 15%);
}
</style>
