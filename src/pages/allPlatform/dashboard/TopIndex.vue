<template>
  <div v-loading2="loading">
    <TopCondition v-model="condition" @search="search"></TopCondition>
    <Result
      :loading="loading"
      :data="data"
      :searchType="searchType"
      :showType="showType"
      v-if="Object.keys(data).length > 0"
    ></Result>
    <ResultFrame v-else>
      <div class="b-flex b-justify-center">{{ $t('$noData') }}</div>
    </ResultFrame>
  </div>
</template>
<script>
import { computed, reactive, toRefs } from 'vue'

import { getTopData } from 'src/api/statAll.js'

import ResultFrame from 'src/components/ResultFrame'

import Result from './Result'
import TopCondition from './TopCondition'
export default {
  name: 'TopIndex',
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
      searchType: 'all',
      showType: 'sales',
      data: {}
    })

    function search() {
      state.data = {}
      state.loading = true
      state.searchType = condition.value.search_type
      state.showType = condition.value.show_type
      getTopData(condition.value)
        .then((res) => {
          if (res.data.code === 20000) {
            state.data = res.data.data
          }
        })
        .finally(() => {
          state.loading = false
        })
    }

    return { condition, search, ...toRefs(state) }
  }
}
</script>
