<template>
  <ResultFrame>
    <HotProductTable
      segmentType="category"
      showType="sales"
      groupType="all"
    ></HotProductTable>
  </ResultFrame>
</template>
<script>
import ResultFrame from 'src/components/ResultFrame'

import HotProductTable from './HotProductTable'
export default {
  name: 'Result',
  components: { ResultFrame, HotProductTable }
}
</script>
