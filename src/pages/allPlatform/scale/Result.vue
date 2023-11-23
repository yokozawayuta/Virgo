<template>
  <ResultFrame>
    <Bar2 segmentType="category" showType="sales" groupType="all"></Bar2>
  </ResultFrame>
</template>
<script>
import ResultFrame from 'src/components/ResultFrame'

import Bar2 from './Bar2'
export default {
  name: 'Result',
  components: { Bar2, ResultFrame }
}
</script>
