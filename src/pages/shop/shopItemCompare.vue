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
    <AmazonShopCompare v-if="market === 'amazon'"></AmazonShopCompare>
    <ItemCompare v-else>545545</ItemCompare>
  </div>
</template>
<script>
import { reactive, toRefs } from 'vue'
import { useRoute } from 'vue-router'

import { getShopDetail } from 'src/api/shop'
import { $t } from 'src/boot/i18n'
import router from 'src/router/index.js'
import { getShopSession } from 'src/util'

import ItemCompare from 'src/pages/item/compare/index.vue'

import AmazonShopCompare from './AmazonShopCompare.vue'

export default {
  components: { ItemCompare, AmazonShopCompare },
  setup() {
    const route = useRoute()
    const state = reactive({
      market: route.query?.Cpage || 'rakuten',
      platform_shop_code: route.query.platform_shop_code
        ? decodeURIComponent(route.query.platform_shop_code)
        : '',
      breadCrumb: []
    })
    state.breadCrumb.push(
      {
        title: state.market.replace(
          state.market[0],
          state.market[0].toUpperCase()
        )
      },
      { title: $t('$shopAnalysis') },
      { title: $t('$shop_all'), path: 'list' },
      { title: $t('$pastData') }
    )
    if (state.platform_shop_code) {
      if (getShopSession(state.platform_shop_code)) {
        state.breadCrumb.splice(
          3,
          0,
          {
            title: getShopSession(state.platform_shop_code),
            path: 'shopList'
          },
          { title: $t('$shop_tableName35'), path: 'itemList' }
        )
        console.log(state.breadCrumb)
      } else {
        const params = {
          market: state.market,
          platform_shop_code: state.platform_shop_code
        }
        getShopDetail(params).then((res) => {
          if (res.data.code === 20000) {
            state.breadCrumb.splice(
              3,
              0,
              {
                title: res.data.data.shop_title,
                path: 'list'
              },
              { title: $t('$shop_tableName35'), path: 'itemList' }
            )
          }
        })
      }
    }
    if (route.query.type) {
      state.breadCrumb.splice(3, 0, {
        title:
          route.query.type === 'title' ? $t('$trackTypeTitle') : $t('$price2')
      })
    }
    function goToPath(path) {
      if (path === 'list') {
        router.push({
          name: 'shopList',
          Cpage: state.market
        })
      } else {
        router.push({
          name: path,
          query: {
            platform_shop_code: encodeURIComponent(state.platform_shop_code),
            Cpage: state.market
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
