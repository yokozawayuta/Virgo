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
        <div v-for="item in tabList" :key="item.type" :class="[tab === item.type ? 'stat-tab-active' : '', 'stat-tab']" @click="switchTab(item.path)">
          <i :class="item.icon"></i>
          {{ item.name }}
          <Tooltip v-if="item.tootip" :msg="item.msg"></Tooltip>
        </div>
      </div>
      <div  class="shop-condition-content">
       <ItemAds v-if="tab === '1'"></ItemAds>
       <AdsAnalysis v-if="tab === '2'"></AdsAnalysis>
       <ItemAdd v-if="tab === '3'"></ItemAdd>
      </div>
    </div>
  </div>
</template>
<script>
import { useRouter } from 'vue-router'
import { reactive, toRefs, watch } from 'vue'
import { $t } from 'boot/i18n.js'
import router from 'src/router/index.js'
import ItemAds from './ItemAds.vue'
import AdsAnalysis from './adsAnalysis.vue'
import ItemAdd from './itemAdd.vue'
export default {
  components: { ItemAds, AdsAnalysis, ItemAdd },
  setup() {
    const route = useRouter()
    const state = reactive({
      market: route.currentRoute.value.query?.Cpage || 'rakuten',
      shopName: '',
      tab: route.currentRoute.value.name || 'itemList',
      unique_item_code: route.currentRoute.value.query.unique_item_code ? decodeURIComponent(route.currentRoute.value.query.unique_item_code) : '',
      platform_shop_code: route.currentRoute.value.query.platform_shop_code ? decodeURIComponent(route.currentRoute.value.query.platform_shop_code) : '',
      shopId: '',
      breadCrumb: [],
      type: '1',
      tabList: [
        { type: '1', name: $t('$shop_item_ads'), icon: 'fa fa-fw fa-cubes', path: 'itemAds' },
        { type: '2', name: $t('$advertisementAnalysis'), icon: 'fas fa-chart-line', path: 'adsAnalysis' },
        { type: '3', name: $t('$trackItem'), icon: 'fa fa-fw fa-eye', path: 'itemAdd' }
      ]
    })

    watch(
      () => route.currentRoute.value.path,
      (newVal, oldval) => {
        state.breadCrumb = []
        state.breadCrumb.push({ title: state.market.replace(state.market[0], state.market[0].toUpperCase()) }, { title: $t('$shopAnalysis') }, { title: $t('$shop_all'), path: 'shopList' }, { title: $t('$itemAdvertisement'), path: 'topItemList' })
        if (route.currentRoute.value.path.indexOf('/itemAds') > -1) {
          state.tab = '1'
          state.breadCrumb.push({ title: $t('$shop_item_ads') })
        } else if (route.currentRoute.value.path.indexOf('/adsAnalysis') > -1) {
          state.tab = '2'
          state.breadCrumb.push({ title: $t('$advertisementAnalysis') })
        } else if (route.currentRoute.value.path.indexOf('/itemAdd') > -1) {
          state.tab = '3'
          state.breadCrumb.push({ title: $t('$trackItem') })
        }
      },
      {
        deep: true,
        immediate: true
      }
    )
    function goToPath(path) {
      if (path === 'shopList') {
        router.push({ name: 'shopList', query: { market: state.market } })
      } else {
        router.push({ name: path, query: { market: state.market, platform_shop_code: encodeURIComponent(state.platform_shop_code) } })
      }
    }
    function switchTab(path) {
      router.push({ name: path, query: { market: state.market, unique_item_code: encodeURIComponent(state.unique_item_code), platform_shop_code: encodeURIComponent(state.platform_shop_code) } })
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
