<template>
  <div id="marker-trend-index" />
  <ResultFrame>
    <Line3
      v-if="isSimple && finish && !loading"
      :data="data"
      :showType="dataShowType"
      @download="handleDownload"
      :isTg="true"
      class="q-mt-md"
    ></Line3>
    <Line4
      v-if="!isSimple && finish && !loading"
      :data="data"
      :showType="dataShowType"
      @download="handleDownload"
      :isTg="true"
      :isEnt="true"
      class="q-mt-md"
    ></Line4>
    <Table2
      v-if="!isSimple && finish && !loading"
      :data="data"
      :isTg="true"
      :isEnt="true"
      :showType="dataShowType"
      @download="handleDownload"
      class="q-mt-md"
    ></Table2>
  </ResultFrame>
</template>
<script>
import { reactive, toRefs } from 'vue'

import { getTrendData, STAT_URL, _handleParams } from '@/api/stat.js'
import ResultFrame from '@/components/ResultFrame'
import Line3 from '@/components/pages/stat/trend/Line3'
import Line4 from '@/components/pages/stat/trend/Line4'
import Table2 from '@/components/pages/stat/trend/Table2'
import { NDownLoad } from '@/util/download'

export default {
  name: 'TrendIndex',
  components: {
    ResultFrame,
    Line3,
    Line4,
    Table2
  },
  props: { condition: {}, isSimple: {} },
  setup(props) {
    const state = reactive({
      loading: false,
      finish: false,
      conditionFinish: false,

      data: {},
      dataShowType: ''
    })

    function getData() {
      const params = {
        ...props.condition,
        segment_type: 'tag',
        show_type: props.condition.show_type === 'sales' ? 'sales' : 'num'
      }
      state.data = {}
      state.dataShowType = params.show_type
      state.loading = true
      state.finish = false
      getTrendData(params)
        .then((res) => {
          if (res.data.code === 20000) {
            state.data = res.data.data
            state.finish = true

            // scroll
            document
              .getElementById('marker-trend-index')
              .scrollIntoView({ behavior: 'smooth' })
          }
        })
        .finally(() => {
          state.loading = false
        })
    }

    function handleDownload(type) {
      let params = {
        ...props.condition,
        show_type: props.condition.show_type === 'sales' ? 'sales' : 'num',
        dl_type: type
      }
      params.segment_type = 'tag'
      params = _handleParams(params)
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
.dateRange {
  color: rgb(0 0 0 / 40%);
  display: flex;
  font-size: 12px;
  font-weight: 700;
  justify-content: center;
  margin-bottom: 0;
}
</style>
