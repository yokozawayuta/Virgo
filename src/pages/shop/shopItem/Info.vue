<template>
  <div>
    <div class="breadCrumb">
      <template v-for="(item, index) in breadCrumb" :key="index">
        <span class="split" v-if="index !== 0"> > </span>
        <span>{{ item }}</span>
      </template>
    </div>
    <div class="b-flex">
      <div :class="[tab === 'itemList' ? 'active' : '', 'tab']" @click="switchTab('itemList')">
        <i class="fas fa-envelope"></i>
        {{ $t('$itemAll') }}
      </div>
      <div :class="[tab === 'trend' ? 'active' : '', 'tab' , 'noborder']" @click="switchTab('trend')">
        <i class="fas fa-table"></i>
        {{ $t('$ShopSituation') }}
      </div>
      <div :class="[tab === 'track' ? 'active' : '', 'tab']" @click="switchTab('track')">
        <i class="fas fa-clipboard-list"></i>
        {{ $t('$shopAdd') }}
      </div>
      <div :class="[tab === 'datail' ? 'active' : '', 'tab']" @click="switchTab('datail')">
        <i class="fas fa-clipboard-list"></i>
        {{ $t('$shopDetail') }}
      </div>
      <div :class="[tab === 'salesTotal' ? 'active' : '', 'tab']" @click="switchTab('salesTotal')">
        <i class="fas fa-clipboard-list"></i>
        {{ $t('$structuralAnalysis') }}
      </div>
      <div :class="[tab === 'category' ? 'active' : '', 'tab']" @click="switchTab('category')">
        <i class="fas fa-clipboard-list"></i>
        {{ $t('$categoryAnalysis') }}
      </div>
      <div :class="[tab === 'topItemList' ? 'active' : '', 'tab']" @click="switchTab('topItemList')">
        <i class="fas fa-clipboard-list"></i>
        {{ $t('$itemAdvertisement') }}
      </div>
      <div :class="[tab === 'analysis' ? 'active' : '', 'tab']" @click="switchTab('analysis')">
        <i class="fas fa-clipboard-list"></i>
        {{ $t('$advertisementAnalysis') }}
      </div>
    </div>
    <!-- <router-view v-slot="{ Component }">
      <component :is="Component" />
    </router-view> -->
  </div>
</template>
<script>
import { ElMessage } from 'element-plus'
import { useRouter } from 'vue-router'
import { reactive, toRefs } from 'vue'
import { getShopInfo } from 'src/api/shopInfo'
import ConditionFrame from 'src/components/ConditionFrame.vue'
import { $t } from 'boot/i18n.js'
export default {
  components: [ConditionFrame],
  setup() {
    alert(123)
    const route = useRouter()
    const state = reactive({
      shopName: '',
      tab: route.currentRoute.value.name || 'itemList',
      shopId: '',
      breadCrumb: [route.currentRoute.value.query?.Cpage || 'rakuten', 'ショップ分析 ', ' ショップ一覧']
    })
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
</style>
