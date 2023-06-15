<template>
  <ResultFrame>
    <DailyChart :isLoading="isLoading" :resultState="resultState" />
  </ResultFrame>
  <MonthlyCondition
    :monthlyConditionState="monthlyConditionState"
    @get-result="getResult"
  />
  <MonthlyChart :isLoading="isLoading" :resultState="resultState" />
</template>

<script>
import { defineComponent } from 'vue'

import ResultFrame from 'src/components/ResultFrame.vue'

import DailyChart from './DailyChart.vue'
import MonthlyChart from './MonthlyChart.vue'
import MonthlyCondition from './MonthlyCondition.vue'

export default defineComponent({
  components: {
    ResultFrame,
    DailyChart,
    MonthlyChart,
    MonthlyCondition
  },
  emits: ['get-result'],
  props: {
    isLoading: {
      type: Boolean,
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
