<template>
  <ResultFrame>
    <DailyChart
      v-if="showingType === 1"
      :isLoading="isLoading"
      :resultState="resultState"
      :showingType="showingType"
      @download="download"
    />
    <DailyTable v-else :resultState="resultState" @download="download" />
  </ResultFrame>
  <MonthlyCondition
    :monthlyConditionState="monthlyConditionState"
    @get-result="getResult"
  />
  <MonthlyChart
    v-if="showingType === 1"
    :isLoading="isLoading2"
    :resultState="resultState"
    @downloadMonth="downloadMonth"
  />
  <MonthlyTable
    v-else
    :resultState="resultState"
    @downloadMonth="downloadMonth"
  />
  <SellerSales
    :resultState="resultState"
    :isLoading="isLoading4"
    @get-result-sales="getResultSales"
    @downloadSeller="downloadSeller"
  />
</template>

<script>
import { defineComponent } from 'vue'

import ResultFrame from 'src/components/ResultFrame.vue'
import SellerSales from 'src/components/pages/item/itemPriceTrend/SellerSales.vue'

import DailyChart from './DailyChart.vue'
import DailyTable from './DailyTable.vue'
import MonthlyChart from './MonthlyChart.vue'
import MonthlyCondition from './MonthlyCondition.vue'
import MonthlyTable from './MonthlyTable.vue'

export default defineComponent({
  components: {
    ResultFrame,
    DailyChart,
    DailyTable,
    MonthlyChart,
    MonthlyCondition,
    MonthlyTable,
    SellerSales
  },
  emits: [
    'get-result',
    'download',
    'downloadMonth',
    'get-result-sales',
    'downloadSeller'
  ],
  props: {
    isLoading: {
      type: Boolean,
      require: true
    },
    isLoading2: {
      type: Boolean,
      require: true
    },
    isLoading3: {
      type: Boolean,
      require: true
    },
    isLoading4: {
      type: Boolean,
      require: true
    },
    showingType: {
      type: Number,
      require: true
    },
    conditionState: {
      require: true
    },
    resultState: {
      require: true
    },
    monthlyConditionState: {
      require: true
    }
  },
  setup(props, { emit }) {
    const getResultSales = () => emit('get-result-sales')
    const getResult = () => {
      emit('get-result')
    }

    const download = (type) => {
      emit('download', type)
    }

    const downloadMonth = (option) => {
      emit('downloadMonth', option)
    }

    const downloadSeller = (type) => {
      emit('downloadSeller', type)
    }

    return {
      getResultSales,
      getResult,
      download,
      downloadMonth,
      downloadSeller
    }
  }
})
</script>
