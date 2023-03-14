<template>
  <div>
    <div v-if="showHeader">
      <div class="breadCrumb">
        <template v-for="(item, index) in breadCrumb" :key="index">
          <span class="split" v-if="index !== 0"> > </span>
          <span>{{ item }}</span>
        </template>
      </div>
      <div class="b-flex">
        <div :class="[tab === 'itemList' ? 'active' : '', 'tab']" @click="switchTab('itemList')">
          <i class="fa fa-fw fa-cubes"></i>
          {{ $t('$itemAll') }}
        </div>
        <div :class="[tab === 'trend' ? 'active' : '', 'tab' , 'noborder']" @click="switchTab('trend')">
          <i class="fa fa-fw fa-line-chart"></i>
          {{ $t('$ShopSituation') }}
        </div>
        <div :class="[tab === 'track' ? 'active' : '', 'tab']" @click="switchTab('track')">
          <i class="fa fa-fw fa-eye"></i>
          {{ $t('$shopAdd') }}
        </div>
        <div :class="[tab === 'datail' ? 'active' : '', 'tab']" @click="switchTab('datail')">
          <i class="fa fa-fw fa-info-circle"></i>
          {{ $t('$shopDetail') }}
        </div>
        <div :class="[tab === 'salesTotal' ? 'active' : '', 'tab']" @click="switchTab('salesTotal')">
          <i class="fa fa-fw fa-sitemap"></i>
          {{ $t('$structuralAnalysis') }}
        </div>
        <div :class="[tab === 'category' ? 'active' : '', 'tab']" @click="switchTab('category')">
          <i class="fa fa-fw fa-th"></i>
          {{ $t('$categoryAnalysis') }}
        </div>
        <div :class="[tab === 'topItemList' ? 'active' : '', 'tab']" @click="switchTab('topItemList')">
          <i class="fa fa-fw "></i>
          {{ $t('$itemAdvertisement') }}
        </div>
        <div :class="[tab === 'analysis' ? 'active' : '', 'tab']" @click="switchTab('analysis')">
          <i class="fa fa-fw "></i>
          {{ $t('$advertisementAnalysis') }}
        </div>
      </div>
    </div>
    <div class="mainBox">
      <router-view v-slot="{ Component }">
        <component :is="Component"/>
      </router-view>
    </div>
  </div>
</template>
<script>
import { ElMessage } from 'element-plus'
import { useRouter } from 'vue-router'
import { reactive, toRefs, watch } from 'vue'
import { getShopInfo } from 'src/api/shopInfo'
import { $t } from 'boot/i18n.js'
export default {
  setup() {
    const route = useRouter()
    const state = reactive({
      shopName: '',
      showHeader: true,
      tab: route.currentRoute.value.name || 'itemList',
      shopId: '',
      breadCrumb: [route.currentRoute.value.query?.Cpage || 'rakuten', 'ショップ分析 ', ' ショップ一覧']
    })
    watch(
      () => route.currentRoute.value.path,
      (newVal, oldval) => {
        if (route.currentRoute.value.path === '/shop') {
          state.showHeader = false
        } else {
          state.showHeader = true
        }
      },
      {
        deep: true,
        immediate: true
      }
    )
    // 获取店铺信息
    function getShop() {
      getShopInfo({ id: state.shopId }).then(res => {
        if (res.data.code === 20000) {
          state.breadCrumb.push(res.data.data.shop_title, $t('$itemAll'))
        } else {
          ElMessage.error(res.data.message)
        }
      })
    }
    getShop()
    return {
      ...toRefs(state)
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
  padding: 0 20px 20px 20px;
  background: white;
  box-shadow: 0 2px 3px rgb(0 0 0 / 15%);
}
</style>
