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
    :isLoading="isLoading"
    :resultState="resultState"
    @download="download"
  />
  <MonthlyTable v-else :resultState="resultState" @download="download" />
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
  emits: ['get-result', 'download'],
  props: {
    isLoading: {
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
    const getResult = (data) => {
      emit('get-result', data)
    }

    const download = (type) => {
      emit('download', type)
    }

    return {
      getResult,
      download
    }
  }
})
</script>
