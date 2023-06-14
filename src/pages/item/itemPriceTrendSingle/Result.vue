<template>
  <ResultFrame>
    <DailyChart :isLoading="isLoading" :resultState="resultState" />
  </ResultFrame>
</template>

<script>
import { defineComponent } from 'vue'

import ResultFrame from 'src/components/ResultFrame.vue'
import DailyChart from './DailyChart.vue'

export default defineComponent({
  components: {
    ResultFrame,
    DailyChart
  },
  props: {
    isLoading: {
      type: Boolean,
      require: true
    },
    resultState: {
      require: true
    }
  },
  setup(props, { emits }) {
    console.log('result')
    console.log('ss')
    console.log('ds')
  }
})
</script>

<style></style>
