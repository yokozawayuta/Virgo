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
        <div v-for="item in tabList" :key="item.type" :class="[tab === item.type ? 'stat-tab-active' : '', 'stat-tab']" @click="switchTab(item.type)">
          <i :class="item.icon"></i>
          {{ item.name }}
          <Tooltip v-if="item.tootip" :msg="item.msg"></Tooltip>
        </div>
      </div>
      <div  class="shop-condition-content">
        <ItemList v-if="tab === '1'"></ItemList>
      </div>
    </div>
  </div>
</template>
<script>
import { useRouter } from 'vue-router'
import { reactive, toRefs, watch } from 'vue'
import { $t } from 'boot/i18n.js'
import ItemList from './ItemList.vue'
export default {
  components: { ItemList },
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
        { type: '1', name: $t('$itemAll'), icon: 'fa fa-fw fa-cubes' },
        { type: '2', name: $t('$ShopSituation'), icon: 'fas fa-chart-line' },
        { type: '3', name: $t('$shopAdd'), icon: 'fa fa-fw fa-eye' },
        { type: '4', name: $t('$shopDetail'), icon: 'fa fa-fw fa-info-circle' },
        { type: '5', name: $t('$structuralAnalysis'), icon: 'fa fa-fw fa-sitemap' },
        { type: '6', name: $t('$categoryAnalysis'), icon: 'fa fa-fw fa-th' },
        { type: '7', name: $t('$itemAdvertisement'), icon: 'fa fa-fw' },
        { type: '8', name: $t('$advertisementAnalysis'), icon: 'fa fa-fw' }
      ]
    })

    watch(
      () => route.currentRoute.value.path,
      (newVal, oldval) => {
        state.breadCrumb = []
        state.breadCrumb.push({ title: state.market.replace(state.market[0], state.market[0].toUpperCase()) }, { title: $t('$shopAnalysis') }, { title: $t('$shop_all') })
        if (route.currentRoute.value.path.indexOf('/itemList/') > -1) {
          state.tab = '1'
          state.breadCrumb.push({ title: $t('$itemAll') })
        } else {
          state.tab = '2'
          state.breadCrumb.push({ title: $t('$ShopSituation') })
        }
      },
      {
        deep: true,
        immediate: true
      }
    )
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
  padding: 20px 10px 60px;
  background: white;
  box-shadow: 0 2px 3px rgb(0 0 0 / 15%);
}
</style>
