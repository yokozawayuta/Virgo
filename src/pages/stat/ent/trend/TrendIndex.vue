<template>
  <ResultFrame>
    <Line1
      v-if="finish && !loading"
      :data="data"
      :segmentType="dataSegmentType"
      :showType="dataShowType"
      @download="handleDownload"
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

import { getTrendData, STAT_URL } from 'src/api/stat.js'
import { NDownLoad } from 'src/util/download'

import ResultFrame from 'src/components/ResultFrame'

import Bar1 from './Bar1'
import Line1 from './Line1'
import Line2 from './Line2'
import Table1 from './Table1'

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
      dataShowType: ''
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
      NDownLoad(params, STAT_URL.GETTRENDDATA, type)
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
