<template>
  <ResultFrame>
    <div v-if="conditionState.reportType === 1">
      <DailyChart :isLoading="isLoading" :resultState="resultState" />
    </div>
    <div v-else>
      <DailyTable />
    </div>
  </ResultFrame>
  <MonthlyCondition
    :monthlyConditionState="monthlyConditionState"
    @get-result="getResult"
  />
  <MonthlyChart
    v-if="conditionState.reportType === 1"
    :isLoading="isLoading"
    :resultState="resultState"
  />
  <MonthlyTable v-else :resultState="resultState" />
</template>

<script>
import { defineComponent } from 'vue'

import ResultFrame from 'src/components/ResultFrame.vue'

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
    MonthlyTable
  },
  emits: ['get-result'],
  props: {
    isLoading: {
      type: Boolean,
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
    const getResult = (data) => {
      emit('get-result', data)
    }

    return {
      getResult
    }
  }
})
</script>
