<template>
  <div>
    <div class="breadCrumb">
      <template v-for="(item, index) in breadCrumb" :key="index">
        <span class="split" v-if="index !== 0"> > </span>
        <span>{{ item }}</span>
      </template>
    </div>
    <div class="b-flex">
      <div :class="[tab === 'setting' ? 'active' : '', 'tab']" @click="switchTab('setting')">
        <i class="fas fa-envelope"></i>
        {{ $t('$itemAll') }}
      </div>
      <div :class="[tab === 'item' ? 'active' : '', 'tab' , 'noborder']" @click="switchTab('item')">
        <i class="fas fa-table"></i>
        {{ $t('$ShopSituation') }}
      </div>
      <div :class="[tab === 'log' ? 'active' : '', 'tab']" @click="switchTab('log')">
        <i class="fas fa-clipboard-list"></i>
        {{ $t('$shopAdd') }}
      </div>
      <div :class="[tab === 'log' ? 'active' : '', 'tab']" @click="switchTab('log')">
        <i class="fas fa-clipboard-list"></i>
        {{ $t('$shopDetail') }}
      </div>
      <div :class="[tab === 'log' ? 'active' : '', 'tab']" @click="switchTab('log')">
        <i class="fas fa-clipboard-list"></i>
        {{ $t('$structuralAnalysis') }}
      </div>
      <div :class="[tab === 'log' ? 'active' : '', 'tab']" @click="switchTab('log')">
        <i class="fas fa-clipboard-list"></i>
        {{ $t('$categoryAnalysis') }}
      </div>
      <div :class="[tab === 'log' ? 'active' : '', 'tab']" @click="switchTab('log')">
        <i class="fas fa-clipboard-list"></i>
        {{ $t('$itemAdvertisement') }}
      </div>
      <div :class="[tab === 'log' ? 'active' : '', 'tab']" @click="switchTab('log')">
        <i class="fas fa-clipboard-list"></i>
        {{ $t('$advertisementAnalysis') }}
      </div>
    </div>
  </div>
</template>
<script>
import { ElMessage } from 'element-plus'
import { useRouter } from 'vue-router'
import { reactive, toRefs } from 'vue'
import { getShopInfo } from 'src/api/shopInfo'
import { $t } from 'boot/i18n.js'
export default {
  setup() {
    const route = useRouter()
    const state = reactive({
      shopName: '',
      shopId: route.currentRoute.value.params.id,
      breadCrumb: [route.currentRoute.value.query?.Cpage || 'rakuten', 'ショップ分析 ', ' ショップ一覧']
    })
    // 获取店铺信息
    function getShop() {
      getShopInfo({ id: state.shopId }).then(res => {
        if (res.data.code === 20000) {
          state.breadCrumb.push(state.shopName, $t('$itemAll'))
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
export default {
  name: 'Index',
