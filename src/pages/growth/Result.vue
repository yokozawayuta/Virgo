<template>
  <ResultFrame>
    <Chart
      :result="result.chartData"
      @download="emitDownload"
      :categoryColumns="categoryColumns"
      @chartSearch="emitChartSearch"
    ></Chart>
    <div class="q-mt-md">
      <DetailTable
        :categoryColumns="categoryColumns"
        :market="market"
        :calculation="calculation"
        :result="result.tableData"
        @download="emitDownload"
        @search="emitSearch"
        @jump="emitJump"
        :auth="result.auth"
        :tab="tab"
      ></DetailTable>
    </div>
  </ResultFrame>
</template>

<script>
import { defineComponent, reactive, toRefs } from 'vue'

import ResultFrame from 'src/components/ResultFrame'

import Chart from './Chart'
import DetailTable from './DetailTable'
export default defineComponent({
  name: 'Result',
  components: {
    ResultFrame,
    Chart,
    DetailTable
  },
  props: {
    result: {},
    categoryColumns: {},
    market: {},
    calculation: {},
    tab: {}
  },
  emits: ['download', 'search', 'jump', 'chartSearch'],
  setup(props, { emit }) {
    const state = reactive({})
    function emitDownload(type) {
      emit('download', type)
    }
    function emitSearch(cids, isParent) {
      emit('search', cids, isParent)
    }
    function emitChartSearch(cids, isParent) {
      emit('chartSearch', cids, isParent)
    }
    function emitJump(type, cid) {
      emit('jump', type, cid)
    }
    return {
      ...toRefs(state),
      emitDownload,
      emitSearch,
      emitJump,
      emitChartSearch
    }
  }
})
</script>
<style lang="scss" scoped></style>
