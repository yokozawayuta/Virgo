<template>
  {{ showingType }}
  <ResultFrame v-if="isAll && isFinished">
    <DailyChart
      v-if="showingType === 1"
      :isLoadingDailySales="isLoadingDailySales"
      :isLoadingPriceTransition="isLoadingPriceTransition"
      :resultState="resultState"
      :showingType="showingType"
      @download="download"
    />
    <DailyTable v-else :resultState="resultState" @download="download" />
  </ResultFrame>
  <ResultFrame v-if="!isAll && isFinished">
    <div v-loading2="!isFinished">
      <AsinDailyChart
        v-if="showingType === 1"
        :resultState="resultState"
        :showingType="showingType"
        @download="download"
      />
      <AsinDailyTable v-else :resultState="resultState" @download="download" />
    </div>
  </ResultFrame>

  <div v-loading2="isLoadingMonthlySales">
    <MonthlyCondition
      :monthlyConditionState="monthlyConditionState"
      @get-result-month="getResultMonth"
    />
    <div>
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
  </div>
  <SellerSales
    :resultState="resultState"
    :isLoading="isLoadingSeller"
    @downloadSeller="downloadSeller"
    @orderType="orderType"
  />
</template>

<script>
import { defineComponent, watch, ref } from 'vue'

import ResultFrame from 'src/components/ResultFrame.vue'
import DailyChart from 'src/components/pages/item/itemPriceTrend/Daily/DailyChart.vue'
import DailyTable from 'src/components/pages/item/itemPriceTrend/Daily/DailyTable.vue'
import MonthlyChart from 'src/components/pages/item/itemPriceTrend/Monthly/MonthlyChart.vue'
import MonthlyCondition from 'src/components/pages/item/itemPriceTrend/Monthly/MonthlyCondition.vue'
import MonthlyTable from 'src/components/pages/item/itemPriceTrend/Monthly/MonthlyTable.vue'
import AsinDailyChart from 'src/components/pages/item/itemPriceTrendSingle/DailyChart.vue'
import AsinDailyTable from 'src/components/pages/item/itemPriceTrendSingle/DailyTable.vue'

import SellerSales from './SellerSales.vue'
export default defineComponent({
  components: {
    DailyChart,
    DailyTable,
    MonthlyChart,
    MonthlyCondition,
    MonthlyTable,
    ResultFrame,
    SellerSales,
    AsinDailyChart,
    AsinDailyTable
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
    isFinished: {
      type: Boolean,
      require: false
    },
    isAll: {
      type: Boolean,
      require: true
    },
    isLoadingSeller: {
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
    const orderType = (option) => emit('orderType', option)
    const downloadSeller = (type) => {
      emit('downloadSeller', type)
    }
    const chartKey = ref(0)
    watch(
      () => props.isLoadingMonthlySales,
      (val) => {
        if (!val) {
          chartKey.value++
        }
      }
    )

    return {
      getResultMonth,
      download,
      downloadMonth,
      downloadSeller,
      chartKey,
      orderType
    }
  }
})
</script>
