<template>
<DayTrend ref="dayRef"  :dataShowType="dataShowType" @changeDataShowType="changeDataShowType"></DayTrend>
<MonthTrend :dataShowType="dataShowType" @changeDataShowType="changeDataShowType"></MonthTrend>

</template>
<script>
import MonthTrend from './MonthTrend'
import DayTrend from './DayTrend'
import { ref } from 'vue'
export default {
  name: 'Index',
  components: {
    MonthTrend,
    DayTrend
  },
  setup() {
    const dayRef = ref(null)
    const dataShowType = ref('chart')

    function changeDataShowType() {
      dataShowType.value = dayRef.value.showType
    }
    return {
      dayRef,
      dataShowType,
      changeDataShowType
    }
  }
}
</script>
