<template>
  <ResultFrame>
    <div v-loading2="loading">
      <el-row class="q-mb-md" :gutter="3">
        <el-col :span="12">
          <Line1
            :data="data"
            :searchType="searchType"
            :showType="showType"
            :key="key"
            style="height: 100%"
          ></Line1>
        </el-col>
        <el-col :span="12">
          <HotMaker
            :data="data"
            :searchType="searchType"
            :showType="showType"
            :key="key"
          ></HotMaker>
        </el-col>
      </el-row>
      <HotItem
        :data="data"
        :searchType="searchType"
        :showType="showType"
        :key="key"
      ></HotItem>
    </div>
  </ResultFrame>
</template>
<script>
import { ref, watch } from 'vue'

import ResultFrame from 'src/components/ResultFrame'

import HotItem from './HotItem'
import HotMaker from './HotMaker'
import Line1 from './Line1'
export default {
  name: 'Result',
  components: { ResultFrame, Line1, HotItem, HotMaker },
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

    return {
      key
    }
  }
}
</script>
