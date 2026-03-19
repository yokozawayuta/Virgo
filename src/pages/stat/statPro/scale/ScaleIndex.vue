<template>
  <div id="scale-index" />
  <ResultFrame>
    <Bar1
      v-if="!isSimple && finish && !loading"
      :data="data"
      :showType="dataShowType"
      @download="handleDownload"
      @research="handleResearch"
      :showDlall="!!condition.cid_path"
      class="q-mt-md"
    ></Bar1>
    <Pie1
      v-if="!isSimple && finish && !loading"
      :data="data"
      :showType="dataShowType"
      @download="handleDownload"
      :showDlall="!!condition.cid_path"
      class="q-mt-md"
    ></Pie1>
    <Table1
      v-if="!isSimple && finish && !loading"
      :data="data"
      :showType="dataShowType"
      @download="handleDownload"
      :title="title"
      :market="condition.market"
      :showDlall="!!condition.cid_path"
      class="q-mt-md"
    ></Table1>
  </ResultFrame>
</template>
<script>
import { reactive, toRefs, computed } from 'vue'

import { getScaleData, STAT_URL, _handleParams } from '@/api/stat.js'
import ResultFrame from '@/components/ResultFrame'
import Bar1 from '@/components/pages/stat/scale/Bar1'
import Pie1 from '@/components/pages/stat/scale/Pie1'
import Table1 from '@/components/pages/stat/scale/Table1'
import { NDownLoad } from '@/util/download'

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
      const { keyword, ...conditionParams } = props.condition
      const params = {
        ...conditionParams,
        segment_type: 'category',
        show_type: props.condition.show_type
      }
      state.data = {}
      state.dataShowType =
        props.condition.show_type === 'hot_item_num' ? 'num' : 'sales'
      state.loading = true
      state.finish = false
      getScaleData(params)
        .then((res) => {
          if (res.data.code === 20000) {
            state.data = res.data.data
            state.finish = true
          }
          // scroll
          document
            .getElementById('scale-index')
            .scrollIntoView({ behavior: 'smooth' })
        })
        .finally(() => {
          state.loading = false
        })
    }

    function handleDownload(type) {
      const { keyword, ...conditionParams } = props.condition
      let params = {
        ...conditionParams,
        segment_type: 'category',
        show_type: props.condition.show_type,
        dl_type: type
      }
      params = _handleParams(params)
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
  color: rgb(0 0 0 / 40%);
  display: flex;
  font-size: 12px;
  font-weight: 700;
  justify-content: center;
  margin-bottom: 0;
}

.el-col {
  padding: 0 15px;
}
</style>
