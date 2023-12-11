<template>
  <div v-loading2="loading">
    <TopCondition v-model="condition" @search="search"></TopCondition>
    <Result
      :loading="loading"
      :data="data"
      :searchType="searchType"
      :showType="showType"
      @download="handleDownload"
      v-if="data.length > 0"
    ></Result>
    <ResultFrame v-else>
      <div class="b-flex b-justify-center">{{ $t('$noData') }}</div>
    </ResultFrame>
  </div>
</template>
<script>
import { computed, reactive, toRefs } from 'vue'

import { getJanData, STATALL_URL } from 'src/api/statAll.js'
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
      searchType: 'jan',
      showType: 'sales',
      data: []
    })

    function search() {
      state.data = {}
      if (!condition.value.date_start || !condition.value.date_end) {
        return
      }
      state.loading = true
      state.searchType = condition.value.search_type
      state.showType = condition.value.show_type
      getJanData(condition.value)
        .then((res) => {
          if (res.data.code === 20000) {
            state.data = res.data.data.list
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
      NDownLoad(params, STATALL_URL.GETJANDATA, type)
    }

    return { condition, search, ...toRefs(state), handleDownload }
  }
}
</script>
