<template>
  <Breadcrumb :catalogTitle="catalogTitle" />
  <div class="main-box">
    <MonthlyTrend />
    <DailyTrend />
  </div>
</template>

<script>
import { defineComponent, ref } from 'vue'
import Breadcrumb from '../component/Breadcrumb'
import MonthlyTrend from './MonthlyTrend'
import DailyTrend from './DailyTrend'

export default defineComponent({
  name: 'itemRankTrendindex',
  components: {
    Breadcrumb,
    MonthlyTrend,
    DailyTrend
  },
  setup() {
    const catalogId = ref(history.state.catalogId)
    const catalogTitle = ref(history.state?.catalogTitle)
    const filterKeywordRef = ref(history.state?.catalogName)
    return {
      catalogId,
      catalogTitle,
      filterKeywordRef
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
