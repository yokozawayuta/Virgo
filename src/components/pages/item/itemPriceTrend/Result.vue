<template>
  <ResultFrame>
    <div v-loading="isLoading">
      <DailyChart
        v-if="showingType === 1"
        :resultState="resultState"
        :showingType="showingType"
        @download="download"
      />
      <DailyTable v-else :resultState="resultState" @download="download" />
    </div>

    <MonthlyCondition
      :monthlyConditionState="monthlyConditionState"
      @get-result-month="getResultMonth"
    />
    <div v-loading="isLoading">
      <MonthlyChart
        v-if="showingType === 1"
        :resultState="resultState"
        @downloadMonth="downloadMonth"
      />
      <MonthlyTable
        v-else
        :resultState="resultState"
        @downloadMonth="downloadMonth"
      />
    </div>
    <!-- <SellerSales
      :resultState="resultState"
      @get-result-sales="getResultSales"
      @downloadSeller="downloadSeller"
    /> -->
  </ResultFrame>
</template>

<script>
import { defineComponent } from 'vue'

import ResultFrame from 'src/components/ResultFrame.vue'
import DailyChart from 'src/components/pages/item/itemPriceTrend/Daily/DailyChart.vue'
import DailyTable from 'src/components/pages/item/itemPriceTrend/Daily/DailyTable.vue'
import MonthlyChart from 'src/components/pages/item/itemPriceTrend/Monthly/MonthlyChart.vue'
import MonthlyCondition from 'src/components/pages/item/itemPriceTrend/Monthly/MonthlyCondition.vue'
import MonthlyTable from 'src/components/pages/item/itemPriceTrend/Monthly/MonthlyTable.vue'
// import SellerSales from 'src/components/pages/item/itemPriceTrend/SellerSales.vue'
export default defineComponent({
  components: {
    DailyChart,
    DailyTable,
    MonthlyChart,
    MonthlyCondition,
    MonthlyTable,
    ResultFrame
    // SellerSales
  },
  emits: [
    'get-result-month',
    'get-result-sales',
    'download',
    'downloadMonth',
    'downloadSeller'
  ],
  props: {
    isLoading: {
      type: Boolean,
      require: true
    },
    showingType: {
      type: Number,
      require: true
    },
    conditionState: { require: true },
    resultState: { require: true },
    monthlyConditionState: { require: true }
  },
  setup(props, { emit }) {
    const getResultMonth = () => emit('get-result-month')
    const getResultSales = () => emit('get-result-sales')
    const download = (type) => emit('download', type)
    const downloadMonth = (option) => emit('downloadMonth', option)
    const downloadSeller = () => emit('downloadSeller')

    return {
      getResultMonth,
      getResultSales,
      download,
      downloadMonth,
      downloadSeller
    }
  }
})
</script>
