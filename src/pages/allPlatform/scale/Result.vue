<template>
  <ResultFrame>
    <div v-loading2="loading">
      <Bar
        :data="data"
        :searchType="searchType"
        :showType="showType"
        :segmentType="segmentType"
        :key="key"
        @download="emitDownload"
        @switchBar="switchBar"
        v-if="!showCombineChart"
      ></Bar>
      <Bar2
        :data="data"
        :searchType="searchType"
        :showType="showType"
        :segmentType="segmentType"
        :key="key"
        @download="emitDownload"
        @switchBar="switchBar"
        v-else
      ></Bar2>
      <Pie
        :data="data"
        :searchType="searchType"
        :showType="showType"
        :segmentType="segmentType"
        :key="key"
        @download="emitDownload"
      ></Pie>
      <ScaleTable
        :data="data"
        :searchType="searchType"
        :showType="showType"
        :segmentType="segmentType"
        :key="key"
        @download="emitDownload"
      ></ScaleTable>
    </div>
  </ResultFrame>
</template>
<script>
import { ref, watch } from 'vue'

import ResultFrame from 'src/components/ResultFrame'

import Bar from './Bar'
import Bar2 from './Bar2'
import Pie from './Pie'
import ScaleTable from './ScaleTable'
export default {
  name: 'Result',
  components: { Bar2, ResultFrame, Pie, ScaleTable, Bar },
  props: {
    loading: {},
    searchType: {},
    showType: {},
    segmentType: {},
    data: {}
  },
  setup(props, { emit }) {
    const key = ref(0)
    watch(
      () => props.loading,
      (value) => {
        if (!value) {
          key.value++
        }
      }
    )

    function emitDownload(type) {
      emit('download', type)
    }

    const showCombineChart = ref(false)
    function switchBar() {
      showCombineChart.value = !showCombineChart.value
    }
    return {
      key,
      emitDownload,
      switchBar,
      showCombineChart
    }
  }
}
</script>
