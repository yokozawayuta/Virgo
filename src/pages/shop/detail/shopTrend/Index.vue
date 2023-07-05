<template>
  <DayTrend
    ref="dayRef"
    :dataShowType="dataShowType"
    @changeDataShowType="changeDataShowType"
  ></DayTrend>
  <MonthTrend
    :dataShowType="dataShowType"
    @changeDataShowType="changeDataShowType"
  ></MonthTrend>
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
