<template>
<DayTrend ref="dayRef"></DayTrend>
<MonthTrend :dataShowType="dataShowType"></MonthTrend>

</template>
<script>
import MonthTrend from './MonthTrend'
import DayTrend from './DayTrend'
import { ref, computed } from 'vue'
export default {
  name: 'Index',
  components: {
    MonthTrend,
    DayTrend
  },
  setup() {
    const dayRef = ref(null)
    const dataShowType = computed(() =>
      dayRef.value?.dataShowType
    )
    return {
      dayRef,
      dataShowType
    }
  }
}
</script>
