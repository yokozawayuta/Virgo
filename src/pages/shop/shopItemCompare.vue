<template>
  <div>
    <div class="shop-breadCrumb shop-breadCrumb1">
      <template v-for="(item, index) in breadCrumb" :key="index">
        <span class="split" v-if="index !== 0">></span>
        <span
          :class="item.path ? 'shop-hover-underline' : ''"
          @click="item.path ? goToPath(item.path) : ''"
        >
          {{ item.title }}
        </span>
      </template>
    </div>
    <ItemCompare></ItemCompare>
  </div>
</template>
<script>
import { reactive, toRefs } from 'vue'
import { useRoute } from 'vue-router'

import { $t } from 'src/boot/i18n'
import router from 'src/router/index.js'

import ItemCompare from 'src/pages/item/compare/index.vue'

export default {
  components: { ItemCompare },
  setup() {
    const route = useRoute()
    const state = reactive({
      market: route.query?.Cpage || 'rakuten',
      breadCrumb: []
    })
    state.breadCrumb.push(
      { title: state.market },
      { title: $t('$shopAnalysis') },
      { title: $t('$shop_all'), path: 'shopList' },
      { title: $t('$pastData') }
    )
    if (route.query.platform_shop_code) {
      state.breadCrumb.splice(2, 0, [
        { title: '店铺名称', path: 'list' },
        { title: $t('$shop_tableName35'), path: 'itemList' }
      ])
    }
    if (route.query.type) {
      state.breadCrumb.splice(3, 0, {
        title:
          route.query.type === 'title' ? $t('$trackTypeTitle') : $t('$price2')
      })
    }
    function goToPath(path) {
      if (path === 'shopList') {
        router.push({ name: 'shopList' })
      } else {
        router.push({
          name: 'shopList',
          query: {
            platform_shop_code: encodeURIComponent(
              route.query.platform_shop_code
            )
          }
        })
      }
    }
    return {
      ...toRefs(state),
      goToPath
    }
  }
}
</script>
