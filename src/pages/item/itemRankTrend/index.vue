<template>
  <Breadcrumb :catalogTitle="catalogTitle" />
  <div class="main-box">
    <!-- FIXME: delete this -->
    <a @click="test">テスト</a>
    <MonthlyTrend :parentState="stateRef" />
    <DailyTrend :parentState="stateRef" />
  </div>
</template>

<script>
import { defineComponent, toRefs, reactive, ref } from 'vue'
import { useRoute } from 'vue-router'
import Breadcrumb from '../component/Breadcrumb'
import MonthlyTrend from './MonthlyTrend'
import DailyTrend from './DailyTrend'

// see https://km.nint.jp/web/#/5/660103
// see https://km.nint.jp/web/#/5/660104
// see https://km.nint.jp/web/#/5/660105
export default defineComponent({
  name: 'itemRankTrendindex',
  components: {
    Breadcrumb,
    MonthlyTrend,
    DailyTrend
  },
  // from Item Analysis
  // ?catalogId=0&itemCode=iphone-14-pro_256gb&access_type=&date=0
  // from Shop analysis:
  // query: { Cpage: state.market, unique_item_code: encodeURIComponent(code), platform_shop_code: encodeURIComponent(state.platform_shop_code) }z
  setup() {
    const route = useRoute()
    const state = reactive({
      catalogTitle: history.state.catalogName,
      market: route.query?.Cpage || 'rakuten',
      unique_item_codes: ['1#:@book#:@17426878'], // sample
      platform_shop_code: '',
      access_type: '',
      catalogId: '',
      dateStart: '',
      dateEnd: ''
    })

    const checkParams = () => {
      const query = route.query
      // itemCode
      // FIXME: use decodeURIcomponent()
      if (query?.unique_item_code !== '') {
        state.unique_item_code = query.unique_item_code
      }
      // shopCode
      // FIXME: use decodeURIcomponent()
      if (query?.platform_shop_code !== '') {
        state.platform_shop_code = query.platform_shop_code
        state.access_type = 'shop'
      } else {
        state.access_type = 'item'
      }
      // catalogId
      if (query?.catalogId !== '') {
        state.catalogId = query.catalogId
      }
      //
      if (query?.date === '0') {
        state.dateStart = ''
        state.dateEnd = ''
      }
    }
    checkParams()
    const stateRef = ref(state)
    const test = () => {
      state.access_type = 'test'
      state.dateStart = '2023-02'
      state.dateEnd = '2023-05'
    }

    return {
      test,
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
