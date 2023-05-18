<template>
  <div class="shop-content">
    <div>
      <div class="shop-breadCrumb ">
        <template v-for="(item, index) in breadCrumb" :key="index">
          <span class="split" v-if="index !== 0"> > </span>
          <span :class="index > 1 && index < breadCrumb.length - 1 ? 'shop-hover-underline' : ''" @click="index === 2 ? goToPath('index') : ''">{{ item.title }}</span>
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
       <ShopAds v-if="tab === '2'"></ShopAds>
       <ItemAds v-if="tab === '3'"></ItemAds>
       <MarketTrack v-if="['4','5','7','6','8'].indexOf(tab) > -1 "></MarketTrack>
      </div>
    </div>
  </div>
</template>
<script>
import { useRouter } from 'vue-router'
import { reactive, toRefs, watch } from 'vue'
import { $t } from 'boot/i18n.js'
import router from 'src/router/index.js'
import AnalysisItemList from './AnalysisItemList.vue'
import MarketTrack from './marketTrack.vue'
import ShopAds from './shopAds/Index'
import ItemAds from './ItemAds/Index'
export default {
  components: { AnalysisItemList, MarketTrack, ShopAds, ItemAds },
  setup() {
    const route = useRouter()
    const state = reactive({
      market: route.currentRoute.value.query?.Cpage || 'rakuten',
      shopName: '',
      tab: route.currentRoute.value.name || 'itemList',
      shopId: '',
      breadCrumb: [],
      type: '1',
      tabList: [
        { type: '1', name: $t('$itemAdvertisement'), icon: 'fa fa-fw fa-cubes', path: 'AnalysisItemList' },
        { type: '2', name: $t('$shop_tableName9'), icon: 'fas fa-chart-line', path: 'AnalysisShopAd' },
        { type: '3', name: $t('$shop_item_ads'), icon: 'fa fa-fw fa-eye', path: 'AnalysisItemAd' },
        { type: '4', name: $t('$addChangeName'), icon: 'fa fa-fw fa-info-circle', path: 'track' },
        { type: '5', name: $t('$shop_tableName5'), icon: 'fa fa-fw fa-sitemap', path: 'track' },
        { type: '6', name: $t('$shop_tableName6'), icon: 'fa fa-fw fa-th', path: 'track' },
        { type: '7', name: $t('$shop_tableName10'), icon: 'fa fa-fw', path: 'track' },
        { type: '8', name: $t('$shop_tableName11'), icon: 'fa fa-fw', path: 'track' }
      ]
    })

    watch(
      () => route.currentRoute.value.path,
      (newVal, oldval) => {
        state.breadCrumb = []
        state.breadCrumb.push({ title: state.market.replace(state.market[0], state.market[0].toUpperCase()) }, { title: $t('$shopAnalysis') }, { title: $t('$shop_all') })
        if (route.currentRoute.value.path.indexOf('/AnalysisItemList') > -1) {
          state.tab = '1'
          state.breadCrumb.push({ title: $t('$itemAdvertisement') })
        } else if (route.currentRoute.value.path.indexOf('/AnalysisShopAd') > -1) {
          state.tab = '2'
          state.breadCrumb.push({ title: $t('$shop_tableName9') })
        } else if (route.currentRoute.value.path.indexOf('/AnalysisItemAd') > -1) {
          state.tab = '3'
          state.breadCrumb.push({ title: $t('$shop_item_ads') })
        } else if (route.currentRoute.value.path.indexOf('/track') > -1) {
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
          } else if (route.currentRoute.value.query.type === 'rank') {
            state.tab = '7'
            str = $t('$shop_tableName10')
          } else if (route.currentRoute.value.query.type === 'new_item') {
            state.tab = '8'
            str = $t('$shop_tableName11')
          }
          state.breadCrumb.push({ title: str })
        }
      },
      {
        deep: true,
        immediate: true
      }
    )
    function goToPath(type, code) {
      if (type === 'index') {
        router.push({ name: 'shopList', query: { market: state.market } })
      } else {
        router.push({ name: 'index', query: { market: state.market, unique_item_code: code } })
      }
    }
    function switchTab(item) {
      if (item.path === 'track') {
        router.push({
          name: 'track',
          query: {
            market: state.market,
            platform_shop_code: encodeURIComponent(state.platform_shop_code),
            type: item.type === '4' ? 'title' : item.type === '5' ? 'price' : item.type === '6' ? 'point' : item.type === '7' ? 'rank' : 'new_item'
          }
        })
      } else {
        router.push({ name: item.path, query: { market: state.market, platform_shop_code: encodeURIComponent(state.platform_shop_code) } })
      }
    }
    return {
      ...toRefs(state),
      goToPath,
      switchTab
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
