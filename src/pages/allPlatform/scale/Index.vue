<template>
  <div v-loading2="loading">
    <TopCondition v-model="condition" @search="search"></TopCondition>
    <Result
      :loading="loading"
      :data="data"
      :searchType="searchType"
      :showType="showType"
      :segmentType="segmentType"
      @download="handleDownload"
      ref="resultRef"
      v-if="Object.keys(data).length > 0"
    ></Result>
    <ResultFrame v-else>
      <div class="b-flex b-justify-center">{{ $t('$noData') }}</div>
    </ResultFrame>
  </div>
</template>
<script>
import { computed, reactive, toRefs, nextTick } from 'vue'

import { STATALL_URL, getCategoryData } from 'src/api/statAll.js'
import { NDownLoad } from 'src/util/download'

import ResultFrame from 'src/components/ResultFrame'

import Result from './Result'
import TopCondition from './TopCondition'
export default {
  name: 'Index',
  components: { TopCondition, Result, ResultFrame },
  props: { modelValue: {} },

  setup(props, { emit }) {
    const condition = computed({
      get: () => props.modelValue,
      set: (newVal) => {
        emit('update:modelValue', newVal)
      }
    })

    const state = reactive({
      loading: false,
      searchType: 'maker',
      showType: 'sales',
      segmentType: 'market',
      data: {},
      resultRef: null
    })

    function search() {
      state.data = {}
      if (!condition.value.date_start || !condition.value.date_end) {
        return
      }
      state.loading = true
      state.searchType = condition.value.search_type
      state.showType = condition.value.show_type
      state.segmentType = condition.value.segment_type
      getCategoryData(condition.value)
        .then((res) => {
          if (res.data.code === 20000) {
            state.data = res.data.data
            nextTick(() => {
              state.resultRef.showCombineChart = false
            })
          }
        })
        .finally(() => {
          state.loading = false
        })
    }

    function handleDownload(type) {
      const params = {
        ...condition.value,
        dl_type: type
      }
      NDownLoad(params, STATALL_URL.GETCATEGORYDATA, type)
    }

    return { condition, search, ...toRefs(state), handleDownload }
  }
}
</script>
