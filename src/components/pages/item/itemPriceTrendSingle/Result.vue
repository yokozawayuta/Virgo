<template>
  <ResultFrame>
    <div v-loading2="isLoadingDaily">
      <DailyChart
        v-if="showingType === 1"
        :resultState="resultState"
        :showingType="showingType"
        @download="download"
      />
      <DailyTable v-else :resultState="resultState" @download="download" />
    </div>
  </ResultFrame>

  <div v-loading2="isLoadingMonthly">
    <MonthlyCondition
      :monthlyConditionState="monthlyConditionState"
      @get-result="getResult"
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
  <div :isLoadingSeller="isLoadingSeller">
    <SellerSales
      :resultState="resultState"
      :isLoading="isLoading4"
      @get-result-sales="getResultSales"
      @downloadSeller="downloadSeller"
    />
  </div>
</template>

<script>
import { defineComponent, watch, ref } from 'vue'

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
    isLoadingDaily: {
      type: Boolean,
      require: true
    },
    isLoadingMonthly: {
      type: Boolean,
      require: true
    },
    isLoadingSeller: {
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

    const chartKey = ref(0)
    watch(
      () => props.isLoadingMonthly,
      (val) => {
        if (!val) {
          chartKey.value++
        }
      }
    )

    return {
      getResultSales,
      getResult,
      download,
      downloadMonth,
      downloadSeller,
      chartKey
    }
  }
})
</script>
