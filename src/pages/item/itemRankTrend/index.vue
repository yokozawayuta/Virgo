<template>
  <div class="item">
    <Breadcrumb :catalogTitle="catalogTitle" />
    <div class="main-box item">
      <Monthly :parentState="stateRef" />
      <Daily :parentState="stateRef" />
    </div>
  </div>
</template>

<script>
import { defineComponent, toRefs, reactive } from 'vue'
import { useRoute } from 'vue-router'

import Breadcrumb from 'src/components/pages/item/ItemBreadcrumbOld'

import Daily from 'src/pages/item/itemRankTrend/Daily'
import Monthly from 'src/pages/item/itemRankTrend/Monthly'

export default defineComponent({
  name: 'itemRankTrendindex',
  components: {
    Breadcrumb,
    Monthly,
    Daily
  },
  setup() {
    const route = useRoute()
    const state = reactive({
      catalogTitle: '',
      market: route.query?.Cpage || 'rakuten',
      unique_item_codes: [],
      platform_shop_code: '',
      access_type: '',
      catalogId: ''
    })

    const checkParams = () => {
      const query = route.query
      if (query?.unique_item_code !== '') {
        state.unique_item_codes = [query.unique_item_code]
      }
      if (query?.platform_shop_code !== '') {
        state.platform_shop_code = decodeURIComponent(query.platform_shop_code)
        state.access_type = 'shop'
      } else {
        state.access_type = 'item'
      }
      if (query?.catalogId !== '' && query?.catalogId !== undefined) {
        state.catalogTitle = query.catalogTitle
      } else if (history.state?.catalogName !== '') {
        state.catalogTitle = history.state?.catalogName
      }
      if (query?.catalogId !== '') {
        state.catalogId = query.catalogId
      }
    }
    checkParams()
    const stateRef = toRefs(state)

    return {
      stateRef,
      checkParams,
      ...toRefs(state)
    }
  }
})
</script>

<style lang="scss" scoped>
.main-box {
  background: #fff;
  border: 1px solid transparent;
  box-shadow: 0 2px 3px rgb(0 0 0 / 15%);
  padding: 0 20px 20px;
}
</style>
