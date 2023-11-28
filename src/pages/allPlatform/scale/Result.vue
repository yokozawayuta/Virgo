<template>
  <ResultFrame>
    <Bar2 segmentType="category" showType="sales" groupType="all"></Bar2>
    <Pie segmentType="category" showType="sales" groupType="all"></Pie>
    <ScaleTable
      segmentType="category"
      showType="sales"
      groupType="all"
    ></ScaleTable>
  </ResultFrame>
</template>
<script>
import ResultFrame from 'src/components/ResultFrame'

import Bar2 from './Bar2'
import Pie from './Pie'
import ScaleTable from './ScaleTable'
export default {
  name: 'Result',
  components: { Bar2, ResultFrame, Pie, ScaleTable }
}
</script>
