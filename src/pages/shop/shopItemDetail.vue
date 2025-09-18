// 店铺分析商品详细一览
<template>
  <div class="shop-content" @touchmove.prevent>
    <div class="shop-breadCrumb">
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

    <itemRankTrend :isShop="true" ref="itemRankTrendRef"></itemRankTrend>
    
    <!-- PDFエクスポートボタン - 商品詳細タブのみ -->
    <div class="pdf-export-container">
      <PdfExportButton 
        target-selector=".shop-content"
        :filename="`${market.charAt(0).toUpperCase() + market.slice(1)}_ショップ分析_商品詳細_${new Date().toISOString().split('T')[0].replace(/-/g, '')}`"
        :include-csv="true"
      />
    </div>
  </div>
</template>
<script>
import { reactive, toRefs } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import { getItemInfo } from '@/api/item'
import { getShopDetail } from '@/api/shop'
import { $t } from '@/boot/i18n'
import PdfExportButton from '@/components/PdfExportButton.vue'
import itemRankTrend from '@/pages/item/itemRankTrend/index'
import { getShopSession } from '@/util'

export default {
  components: { 
    itemRankTrend,
    PdfExportButton
  },
  setup() {
    const route = useRoute()
    const router = useRouter()
    const state = reactive({
      platform_shop_code: decodeURIComponent(route.query.platform_shop_code),
      unique_item_code: route.query.unique_item_code,
      market: route.query.Cpage || 'rakuten',
      breadCrumb: [
        {
          title:
            route.query.Cpage.replace(
              route.query.Cpage[0],
              route.query.Cpage[0].toUpperCase()
            ) || 'Rakuten'
        },
        { title: $t('$shopAnalysis') },
        { title: $t('$shop_all'), path: 'list' },
        { title: '' },
        { title: $t('$shop_tableName35') },
        { title: '' },
        { title: $t('$gotoItemDetail') }
      ]
    })
    if (
      route.query.type_local === 'title' ||
      route.query.type_local === 'price'
    ) {
      state.breadCrumb.splice(3, 0, {
        title:
          route.query.type_local === 'title'
            ? $t('$shop_change_name')
            : $t('$price2')
      })
      state.breadCrumb[4].title = getShopSession(state.platform_shop_code)
      state.breadCrumb[4].path = 'shopList'
      state.breadCrumb[6].title = getShopSession(state.unique_item_code)
      state.breadCrumb[6].path = 'itemList'
    } else {
      state.breadCrumb[3].title = getShopSession(state.platform_shop_code)
      state.breadCrumb[3].path = 'shopList'
      state.breadCrumb[4].path = 'item'
      state.breadCrumb[5].title = getShopSession(state.unique_item_code)
      state.breadCrumb[5].path = 'itemList'
    }
    if (!getShopSession(state.platform_shop_code)) {
      const params = {
        market: state.market,
        platform_shop_code: state.platform_shop_code
      }
      getShopDetail(params).then((res) => {
        if (res.data.code === 20000) {
          if (route.query.type_local) {
            state.breadCrumb[4].title = res.data.data.shop_title
          } else {
            state.breadCrumb[3].title = res.data.data.shop_title
          }
          getItem()
        }
      })
    } else {
      getItem()
    }
    function getItem() {
      if (!getShopSession(state.unique_item_code)) {
        const params = {
          market: state.market,
          unique_item_codes: [state.unique_item_code]
        }
        getItemInfo(params).then((res) => {
          if (res.data.code === 20000) {
            if (route.query.type_local) {
              state.breadCrumb[6].title = res.data.data.list[0].item_title
            } else {
              state.breadCrumb[5].title = res.data.data.list[0].item_title
            }
          }
        })
      }
    }

    function goToPath(path) {
      if (path === 'list') {
        router.push({ name: 'shopList' })
      } else if (path === 'shopList') {
        router.push({
          name: 'shopList',
          query: {
            platform_shop_code: route.query.platform_shop_code,
            Cpage: route.query.Cpage
          }
        })
      } else if (path === 'itemList') {
        router.push({
          name: 'itemList',
          query: {
            platform_shop_code: decodeURIComponent(
              route.query.platform_shop_code
            ),
            item_code: decodeURIComponent(route.query.item_code),
            Cpage: route.query.Cpage
          }
        })
      } else if (path === 'item') {
        router.push({
          name: 'itemList',
          query: {
            platform_shop_code: decodeURIComponent(
              route.query.platform_shop_code
            ),
            Cpage: route.query.Cpage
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

<style scoped lang="scss">
.pdf-export-container {
  position: fixed;
  bottom: 560px;
  right: 20px;
  z-index: 1000;
}
</style>
