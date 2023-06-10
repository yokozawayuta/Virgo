<template>
  <Breadcrumb :catalogTitle="catalogTitle" />
  <div class="main-box">
    <Monthly :parentState="stateRef" />
    <Daily :parentState="stateRef" />
  </div>
</template>

<script>
import { defineComponent, toRefs, reactive, ref } from 'vue'
import { useRoute } from 'vue-router'

import Breadcrumb from 'src/components/pages/item/ItemBreadcrumbOld'

import Monthly from 'src/pages/item/itemRankTrend/Monthly'
import Daily from 'src/pages/item/itemRankTrend/Daily'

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
        state.unique_item_codes = [decodeURIComponent(query.unique_item_code)]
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
    const stateRef = ref(state)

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
  border: 1px solid transparent;
  padding: 0 20px 20px;
  background: white;
  box-shadow: 0 2px 3px rgb(0 0 0 / 15%);
}
</style>
