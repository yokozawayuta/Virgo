<template>
  <ResultFrame>
    <div v-loading2="loading">
      <HotProductTable
        :data="data"
        :searchType="searchType"
        :showType="showType"
        :key="key"
        @download="emitDownload"
      ></HotProductTable>
    </div>
  </ResultFrame>
</template>
<script>
import { ref, watch } from 'vue'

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

    return {
      key,
      emitDownload
    }
  }
}
</script>
