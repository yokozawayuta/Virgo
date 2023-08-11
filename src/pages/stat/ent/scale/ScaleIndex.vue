<template>
  <ResultFrame>
    <Bar1
      v-if="finish && !loading"
      :data="data"
      :segmentType="dataSegmentType"
      :showType="dataShowType"
      @download="handleDownload"
      @research="handleResearch"
      :showDlall="!!condition.cid_path && dataSegmentType === 'category'"
      class="q-mt-md"
    ></Bar1>
    <Pie1
      v-if="finish && !loading && dataSegmentType === 'maker'"
      :title="$t('$scale_pie1')"
      :containOther="true"
      :data="data"
      :segmentType="dataSegmentType"
      :showType="dataShowType"
      @download="handleDownload"
      :showDlall="!!condition.cid_path && dataSegmentType === 'category'"
      class="q-mt-md"
    ></Pie1>
    <Pie1
      v-if="finish && !loading"
      :title="
        dataSegmentType === 'maker' ? $t('$scale_index1') : $t('$scale_pie1')
      "
      :data="data"
      :segmentType="dataSegmentType"
      :showType="dataShowType"
      @download="handleDownload"
      :showDlall="!!condition.cid_path && dataSegmentType === 'category'"
      class="q-mt-md"
    ></Pie1>
    <Table1
      v-if="finish && !loading"
      :data="data"
      :segmentType="dataSegmentType"
      :showType="dataShowType"
      @download="handleDownload"
      :showDlall="!!condition.cid_path && dataSegmentType === 'category'"
      class="q-mt-md"
    ></Table1>
  </ResultFrame>
</template>
<script>
import { reactive, toRefs } from 'vue'

import { getScaleData, STAT_URL } from 'src/api/stat.js'
import { NDownLoad } from 'src/util/download'

import ResultFrame from 'src/components/ResultFrame'

import Bar1 from './Bar1.vue'
import Pie1 from './Pie1.vue'
import Table1 from './Table1.vue'

export default {
  name: 'TrendIndex',
  components: {
    ResultFrame,
    Bar1,
    Pie1,
    Table1
  },
  emits: ['research'],
  props: { condition: {} },
  setup(props, { emit }) {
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
        dl_type: type
      }

      NDownLoad(params, STAT_URL.GETSCALEDATA, type)
    }

    function handleResearch(params) {
      emit('research', params)
    }

    return {
      ...toRefs(state),
      getData,
      handleDownload,
      handleResearch
    }
  }
}
</script>

<style scoped lang="scss">
.el-col {
  padding: 0 15px;
}
</style>
