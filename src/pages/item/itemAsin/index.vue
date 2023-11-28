<template>
  <Result
    :isLoadingDailySales="isLoadingDailySales"
    :isLoadingPriceTransition="isLoadingPriceTransition"
    :isLoadingMonthlySales="isLoadingMonthlySales"
    :conditionState="conditionState"
    :resultState="resultState"
    :monthlyConditionState="monthlyConditionState"
    :showingType="showingType"
    @get-result-month="getMonthlyTrendSales"
    @download="download"
    @downloadMonth="downloadMonth"
  />
</template>
<script>
import Result from './Result.vue'
export default {
  components: {
    Result
  },
  props: {
    condition: {
      require: true
    }
  },
  setup(props, { emit }) {}
}
</script>
