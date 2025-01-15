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
      :comparisonData="comparisonData"
      :segmentType="dataSegmentType"
      :showType="dataShowType"
      @download="handleDownload"
      :isComparisonActive="isComparisonActive"
      :fetchedComparisonOption="fetchedComparisonOption"
      @getData="getData"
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
import Line1, { ComparisonOption } from './Line1'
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
      comparisonData: {},
      dataSegmentType: '',
      dataShowType: '',
      fetchedComparisonOption: ComparisonOption.YOY,
      isComparisonActive: false // 比較のチェックボックスのフラグ
    })

    function getData(comparisonOption) {
      let params = {
        ...props.condition
      }

      if (comparisonOption) {
        params = updateDatesOfCondition(params, comparisonOption)
        state.fetchedComparisonOption = comparisonOption
      }

      // fetch前にデータ初期化
      comparisonOption ? (state.comparisonData = {}) : (state.data = {})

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
            comparisonOption
              ? (state.comparisonData = res.data.data)
              : (state.data = res.data.data)
            state.finish = true
          }
        })
        .finally(() => {
          state.loading = false
        })
    }

    function handleDownload(type, comparisonOption) {
      let params = {
        ...props.condition,
        dl_type: type
      }

      if (comparisonOption) {
        params = updateDatesOfCondition(params, comparisonOption)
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

function updateDatesOfCondition(params, comparisonOption) {
  switch (comparisonOption) {
    // 前年比
    case ComparisonOption.YOY: {
      const startDate = new Date(params.date_start)
      const endDate = new Date(params.date_end)
      startDate.setFullYear(startDate.getFullYear() - 1)
      endDate.setFullYear(endDate.getFullYear() - 1)
      params.date_start = `${startDate.getFullYear()}-${String(
        startDate.getMonth() + 1
      ).padStart(2, '0')}`
      params.date_end = `${endDate.getFullYear()}-${String(
        endDate.getMonth() + 1
      ).padStart(2, '0')}`
      break
    }
    // 前期比
    case ComparisonOption.RECENT: {
      const startDate = new Date(params.date_start)
      const endDate = new Date(params.date_end)
      const diffTime = endDate.getTime() - startDate.getTime()
      startDate.setTime(startDate.getTime() - diffTime)
      endDate.setTime(endDate.getTime() - diffTime)
      params.date_start = `${startDate.getFullYear()}-${String(
        startDate.getMonth() + 1
      ).padStart(2, '0')}`
      params.date_end = `${endDate.getFullYear()}-${String(
        endDate.getMonth() + 1
      ).padStart(2, '0')}`
      break
    }
    default:
      break
  }
  return params
}
</script>

<style scoped lang="scss">
.el-col {
  padding: 0 15px;
}
</style>
