<template>
  <div id="trend-index" />
  <ResultFrame>
    <Line1
      v-if="finish && !loading && !loadingCompData"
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
      v-if="
        finish &&
        !loading &&
        condition.date_type === 'month' &&
        !loadingCompData
      "
      :data="data"
      :segmentType="dataSegmentType"
      :showType="dataShowType"
      @download="handleDownload"
      class="q-mt-md"
    ></Line2>
    <Bar1
      v-if="finish && !loading && !loadingCompData"
      :data="data"
      :segmentType="dataSegmentType"
      :showType="dataShowType"
      @download="handleDownload"
      class="q-mt-md"
    ></Bar1>
    <Table1
      v-if="finish && !loading && !loadingCompData"
      :data="data"
      :segmentType="dataSegmentType"
      :showType="dataShowType"
      @download="handleDownload"
      class="q-mt-md"
    ></Table1>
  </ResultFrame>
</template>
<script>
import { reactive, toRefs, watch } from 'vue'

import Bar1 from './Bar1'
import Line1, { ComparisonOption } from './Line1'
import Line2 from './Line2'
import Table1 from './Table1'

import { getTrendData, dlGetTrendData } from '@/api/stat.js'
import ResultFrame from '@/components/ResultFrame'
import { getYoyDate, getRecentDate } from '@/util/date'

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
      loadingCompData: false,
      finish: false,
      data: {},
      comparisonData: {},
      dataSegmentType: '',
      dataShowType: '',
      fetchedComparisonOption: ComparisonOption.YOY,
      isComparisonActive: props.condition.isComparisonActive || false // 比較のチェックボックスのフラグ
    })

    // isComparisonActive の変更を監視する
    watch(
      () => props.condition.isComparisonActive,
      (isActive) => {
        state.isComparisonActive = isActive
      }
    )

    function getData(comparisonOption) {
      const { keyword, ...conditionParams } = props.condition
      let params = {
        ...conditionParams
      }

      // 比較チャートが表示された状態で再検索された場合、通常データに合わせて比較データも取得・更新する
      if (!comparisonOption && state.isComparisonActive) {
        getData(state.fetchedComparisonOption)
      }

      if (comparisonOption) {
        params = updateDatesOfCondition(params, comparisonOption)
        state.fetchedComparisonOption = comparisonOption
      }

      // fetch前にデータ初期化
      if (comparisonOption) {
        state.comparisonData = {}
        state.loadingCompData = true
      } else {
        state.data = {}
        state.loading = true
        state.finish = false
      }

      state.dataSegmentType = params.segment_type
      state.dataShowType = params.show_type
      if (params.segment_type === 'maker') {
        params.sort_type = props.condition.sort_type
      } else {
        params.sort_type = 'total'
      }
      getTrendData(params)
        .then((res) => {
          if (res.data.code === 20000) {
            if (comparisonOption) {
              state.comparisonData = res.data.data
            } else {
              state.data = res.data.data
              state.finish = true
            }

            // scroll
            document
              .getElementById('trend-index')
              .scrollIntoView({ behavior: 'smooth' })
          }
        })
        .finally(() => {
          comparisonOption
            ? (state.loadingCompData = false)
            : (state.loading = false)
        })
    }

    function handleDownload(type, comparisonOption) {
      const { keyword, ...conditionParams } = props.condition
      let params = {
        ...conditionParams,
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
      const yoyDates = getYoyDate(params.date_start, params.date_end)
      params.date_start = yoyDates.date_start
      params.date_end = yoyDates.date_end
      break
    }
    // 前期比
    case ComparisonOption.RECENT: {
      const recentDates = getRecentDate(params.date_start, params.date_end)
      params.date_start = recentDates.date_start
      params.date_end = recentDates.date_end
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
