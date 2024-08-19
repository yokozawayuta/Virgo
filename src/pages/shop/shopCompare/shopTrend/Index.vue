<template>
  <DayTrend ref="dayRef"></DayTrend>
  <MonthTrend ref="monthRef"></MonthTrend>
</template>
<script>
import { ref } from 'vue'

import DayTrend from './DayTrend'
import MonthTrend from './MonthTrend'

export default {
  name: 'Index',
  components: {
    MonthTrend,
    DayTrend
  },
  setup() {
    const dayRef = ref(null)
    const monthRef = ref(null)
    function pageSearch() {
      dayRef.value.submitForm()
      monthRef.value.submitForm()
    }
    return {
      pageSearch,
      dayRef,
      monthRef
    }
  }
}
</script>
