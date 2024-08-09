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

import HotProductTable from './HotProductTable'

import ResultFrame from '@/components/ResultFrame'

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
