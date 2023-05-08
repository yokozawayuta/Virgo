<template>
<DayTrend></DayTrend>
<MonthTrend></MonthTrend>

</template>
<script>
import MonthTrend from './MonthTrend'
import DayTrend from './DayTrend'
export default {
  name: 'Index',
  components: {
    MonthTrend,
    DayTrend
  },
  setup() {
  }
}
</script>
