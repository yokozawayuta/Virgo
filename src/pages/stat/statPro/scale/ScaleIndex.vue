<template>
  <ResultFrame>
    <Bar1
      v-if="!isSimple && finish && !loading"
      :data="data"
      :showType="dataShowType"
      @download="handleDownload"
      @research="handleResearch"
      class="q-mt-md"
      :showDlall="!!condition.cid_path"
    ></Bar1>
    <Pie1
      v-if="!isSimple && finish && !loading"
      :data="data"
      :showType="dataShowType"
      @download="handleDownload"
      class="q-mt-md"
      :showDlall="!!condition.cid_path"
    ></Pie1>
    <Table1
      v-if="!isSimple && finish && !loading"
      :data="data"
      :showType="dataShowType"
      @download="handleDownload"
      :title="title"
      :market="condition.market"
      class="q-mt-md"
      :showDlall="!!condition.cid_path"
    ></Table1>
  </ResultFrame>
</template>
<script>
import { reactive, toRefs, computed } from 'vue'

import { getScaleData, STAT_URL } from 'src/api/stat.js'
import { NDownLoad } from 'src/util/download'

import ResultFrame from 'src/components/ResultFrame'

import Bar1 from './Bar1'
import Pie1 from './Pie1'
import Table1 from './Table1'

export default {
  name: 'TrendIndex',
  components: {
    ResultFrame,
    Bar1,
    Pie1,
    Table1
  },
  props: { condition: {}, isSimple: {} },
  emits: ['research'],
  setup(props, { emit }) {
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
        segment_type: 'category',
        show_type:
          props.condition.show_type === 'num' ? 'hot_item_num' : 'sales'
      }
      state.data = {}
      state.dataShowType = props.condition.show_type
      state.loading = true
      state.finish = false
      getScaleData(params)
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
        segment_type: 'category',
        show_type:
          props.condition.show_type === 'num' ? 'hot_item_num' : 'sales',
        dl_type: type
      }
      NDownLoad(params, STAT_URL.GETSCALEDATA, type)
    }

    function handleResearch(params) {
      params.segmentType = 'category'
      emit('research', params)
    }

    const title = computed(() => {
      return props.condition.cid_path ? '' : 'all'
    })

    return {
      ...toRefs(state),
      getData,
      handleDownload,
      handleResearch,
      title
    }
  }
}
</script>

<style scoped lang="scss">
.dateRange {
  display: flex;
  justify-content: center;
  font-size: 12px;
  font-weight: 700;

  margin-bottom: 0px;
  color: rgba(0, 0, 0, 0.4);
}
.el-col {
  padding: 0 15px;
}
</style>
