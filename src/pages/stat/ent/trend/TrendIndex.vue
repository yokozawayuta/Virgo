<template>
  <ResultFrame>
    <template #comparison>
      <el-checkbox v-model="isComparisonActive" class="b-margin-right20">
        {{ $t('$stat_comparison') }}
      </el-checkbox>
    </template>

    <Line1
      v-if="finish && !loading"
      :data="data"
      :segmentType="dataSegmentType"
      :showType="dataShowType"
      @download="handleDownload"
      :isComparisonActive="isComparisonActive"
      class="q-mt-md"
    ></Line1>
    <Line2
      v-if="finish && !loading"
      :data="data"
      :segmentType="dataSegmentType"
      :showType="dataShowType"
      @download="handleDownload"
      class="q-mt-md"
    ></Line2>
    <Bar1
      v-if="finish && !loading"
      :data="data"
      :segmentType="dataSegmentType"
      :showType="dataShowType"
      @download="handleDownload"
      class="q-mt-md"
    ></Bar1>
    <Table1
      v-if="finish && !loading"
      :data="data"
      :segmentType="dataSegmentType"
      :showType="dataShowType"
      @download="handleDownload"
      class="q-mt-md"
    ></Table1>
  </ResultFrame>
</template>
<script>
import { reactive, toRefs } from 'vue'

import Bar1 from './Bar1'
import Line1 from './Line1'
import Line2 from './Line2'
import Table1 from './Table1'

import { getTrendData, dlGetTrendData } from '@/api/stat.js'
import ResultFrame from '@/components/ResultFrame'

export default {
  name: 'TrendIndex',
  components: {
    ResultFrame,
    Bar1,
    Line1,
    Line2,
    Table1
  },
  props: { condition: {} },
  setup(props) {
    const state = reactive({
      loading: false,
      finish: false,
      data: {},
      dataSegmentType: '',
      dataShowType: '',
      isComparisonActive: false // 比較のチェックボックスのフラグ
    })

    function getData() {
      const params = {
        ...props.condition
      }

      state.data = {}
      state.dataSegmentType = params.segment_type
      state.dataShowType = params.show_type
      state.loading = true
      state.finish = false
      if (params.segment_type === 'maker') {
        params.sort_type = props.condition.sort_type
      } else {
        params.sort_type = 'total'
      }
      getTrendData(params)
        .then((res) => {
          if (res.data.code === 20000) {
            state.data = res.data.data
            state.finish = true
          }
        })
        .finally(() => {
          state.loading = false
        })
    }

    function handleDownload(type) {
      const params = {
        ...props.condition,
        dl_type: type
      }
      dlGetTrendData(params, type)
    }

    return {
      ...toRefs(state),
      getData,
      handleDownload
    }
  }
}
</script>

<style scoped lang="scss">
.el-col {
  padding: 0 15px;
}
</style>
