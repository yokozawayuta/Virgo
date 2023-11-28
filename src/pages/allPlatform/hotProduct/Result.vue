<template>
  <ResultFrame>
    <div v-loading2="loading">
      <HotProductTable
        :data="data"
        :searchType="searchType"
        :showType="showType"
      ></HotProductTable>
    </div>
  </ResultFrame>
</template>
<script>
import ResultFrame from 'src/components/ResultFrame'

import HotProductTable from './HotProductTable'
export default {
  name: 'Result',
  components: { ResultFrame, HotProductTable },
  props: {
    loading: {},
    searchType: {},
    showType: {},
    data: {}
  }
}
</script>
