<template>
  <div>
    <TopCondition v-model="condition" @search="search"></TopCondition>
    <Result
      :loading="loading"
      :data="data"
      :searchType="searchType"
      :showType="showType"
      :segmentType="segmentType"
      @download="handleDownload"
      v-if="Object.keys(data).length > 0"
    ></Result>
  </div>
</template>
<script>
import { computed, reactive, toRefs } from 'vue'

import { STATALL_URL, getCategoryData } from 'src/api/statAll.js'
import { NDownLoad } from 'src/util/download'

import Result from './Result'
import TopCondition from './TopCondition'
export default {
  name: 'Index',
  components: { TopCondition, Result },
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
      data: {}
    })

    function search() {
      state.loading = true
      state.searchType = condition.value.search_type
      state.showType = condition.value.show_type
      state.segmentType = condition.value.segment_type
      getCategoryData(condition.value)
        .then((res) => {
          if (res.data.code === 20000) {
            state.data = res.data.data
          }
        })
        .finally(() => {
          state.loading = false
        })

      setTimeout(() => {
        state.loading = false
      }, 2000)
    }

    function handleDownload(type) {
      const params = {
        ...condition.value,
        dl_type: type
      }
      console.log(params)
      NDownLoad(params, STATALL_URL.GETCATEGORYDATA, type)
    }

    return { condition, search, ...toRefs(state), handleDownload }
  }
}
</script>
