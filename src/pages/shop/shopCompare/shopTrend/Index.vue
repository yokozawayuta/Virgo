<template>
  <DayTrend></DayTrend>
  <MonthTrend></MonthTrend>
</template>
<script>
import DayTrend from './DayTrend'
import MonthTrend from './MonthTrend'
export default {
  name: 'Index',
  components: {
    MonthTrend,
    DayTrend
  },
  setup() {}
}
</script>
