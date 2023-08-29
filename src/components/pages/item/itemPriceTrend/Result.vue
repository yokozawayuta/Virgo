<template>
  <ResultFrame>
    <DailyChart
      v-if="showingType === 1"
      :isLoadingDailySales="isLoadingDailySales"
      :isLoadingPriceTransition="isLoadingPriceTransition"
      :resultState="resultState"
      :showingType="showingType"
      @download="download"
    />
    <DailyTable v-else :resultState="resultState" @download="download" />

    <MonthlyCondition
      :monthlyConditionState="monthlyConditionState"
      @get-result-month="getResultMonth"
    />
    <div v-loading2="isLoadingMonthlySales" v-if="chartKey">
      <MonthlyChart
        v-if="showingType === 1"
        :resultState="resultState"
        @downloadMonth="downloadMonth"
        :key="chartKey"
      />
      <MonthlyTable
        v-else
        :resultState="resultState"
        @downloadMonth="downloadMonth"
      />
    </div>
  </ResultFrame>
</template>

<script>
import { defineComponent, watch, ref } from 'vue'

import ResultFrame from 'src/components/ResultFrame.vue'
import DailyChart from 'src/components/pages/item/itemPriceTrend/Daily/DailyChart.vue'
import DailyTable from 'src/components/pages/item/itemPriceTrend/Daily/DailyTable.vue'
import MonthlyChart from 'src/components/pages/item/itemPriceTrend/Monthly/MonthlyChart.vue'
import MonthlyCondition from 'src/components/pages/item/itemPriceTrend/Monthly/MonthlyCondition.vue'
import MonthlyTable from 'src/components/pages/item/itemPriceTrend/Monthly/MonthlyTable.vue'
export default defineComponent({
  components: {
    DailyChart,
    DailyTable,
    MonthlyChart,
    MonthlyCondition,
    MonthlyTable,
    ResultFrame
  },
  emits: [
    'get-result-month',
    'get-result-sales',
    'download',
    'downloadMonth',
    'downloadSeller'
  ],
  props: {
    isLoadingDailySales: {
      type: Boolean,
      require: true
    },
    isLoadingPriceTransition: {
      type: Boolean,
      require: true
    },
    isLoadingMonthlySales: {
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
    const download = (type) => emit('download', type)
    const downloadMonth = (option) => emit('downloadMonth', option)
    const chartKey = ref(0)
    watch(
      () => props.isLoadingMonthlySales,
      (value) => {
        if (props.showingType === 1 && !value) {
          chartKey.value++
          console.log(222)
        }
      }
    )
    return {
      getResultMonth,
      download,
      downloadMonth,
      chartKey
    }
  }
})
</script>
