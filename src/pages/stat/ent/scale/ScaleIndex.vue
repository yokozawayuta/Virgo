<template>
  <div id="scale-index" />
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
      v-if="
        finish &&
        !loading &&
        (dataSegmentType === 'maker' || dataSegmentType === 'brand')
      "
      :title="title"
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
      :title="title"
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
import { computed, reactive, toRefs } from 'vue'

import Bar1 from './Bar1.vue'
import Pie1 from './Pie1.vue'
import Table1 from './Table1.vue'

import { getScaleData, dlGetScaleData } from '@/api/stat.js'
import { $t } from '@/boot/i18n'
import ResultFrame from '@/components/ResultFrame'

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

    const segmentTypeMap = computed(() => ({
      category: $t('$trend_tablep4'),
      maker: $t('$trend_tablep5'),
      gender: $t('$trend_tablep6'),
      price_segment: $t('$trend_tablep7'),
      brand: $t('$trend_tablep8')
    }))

    const title = computed(() => {
      if (
        state.dataSegmentType === 'maker' ||
        state.dataSegmentType === 'brand'
      ) {
        return segmentTypeMap.value[state.dataSegmentType] + $t('$scale_index1')
      } else {
        return segmentTypeMap.value[state.dataSegmentType] + $t('$scale_pie1')
      }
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

            // scroll
            document
              .getElementById('scale-index')
              .scrollIntoView({ behavior: 'smooth' })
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

      dlGetScaleData(params, type)
    }

    function handleResearch(params) {
      emit('research', params)
    }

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
.el-col {
  padding: 0 15px;
}
</style>
