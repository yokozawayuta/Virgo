<template>
  <div id="scale-index" />
  <ResultFrame>
    <Bar1
      v-if="finish && !loading && !loadingCompData"
      :data="data"
      :comparisonData="comparisonData"
      :segmentType="dataSegmentType"
      :showType="dataShowType"
      @download="handleDownload"
      @getData="getData"
      @research="handleResearch"
      :isComparisonActive="isComparisonActive"
      :fetchedComparisonOption="fetchedComparisonOption"
      :showDlall="!!condition.cid_path && dataSegmentType === 'category'"
      class="q-mt-md"
    ></Bar1>

    <Pie1
      v-if="finish && !loading && !loadingCompData"
      :title="title"
      :containOther="dataSegmentType === 'maker' || dataSegmentType === 'brand'"
      :data="data"
      :comparisonData="comparisonData"
      :segmentType="dataSegmentType"
      :showType="dataShowType"
      @download="handleDownload"
      @getData="getData"
      :isComparisonActive="isComparisonActive"
      :fetchedComparisonOption="fetchedComparisonOption"
      :showDlall="!!condition.cid_path && dataSegmentType === 'category'"
      class="q-mt-md"
    ></Pie1>

    <Table1
      v-if="finish && !loading && !loadingCompData"
      :data="data"
      :comparisonData="comparisonData"
      :segmentType="dataSegmentType"
      :showType="dataShowType"
      @download="handleDownload"
      @getData="getData"
      :isComparisonActive="isComparisonActive"
      :fetchedComparisonOption="fetchedComparisonOption"
      :showDlall="!!condition.cid_path && dataSegmentType === 'category'"
      class="q-mt-md"
    ></Table1>
  </ResultFrame>
</template>
<script>
import { computed, reactive, toRefs, watch } from 'vue'

import Bar1 from './Bar1.vue'
import Pie1, { ComparisonOption } from './Pie1.vue'
import Table1 from './Table1.vue'

import { getScaleData, dlGetScaleData } from '@/api/stat.js'
import { $t } from '@/boot/i18n'
import ResultFrame from '@/components/ResultFrame'
import { getYoyDate, getRecentDate } from '@/util/date'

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
    watch(() => props.condition.isComparisonActive, (isActive) => {
      state.isComparisonActive = isActive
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

    function getData(comparisonOption) {
      // 比較チャートが表示された状態で再検索された場合、通常データに合わせて比較データも取得・更新する
      if (!comparisonOption && state.isComparisonActive) {
        getData(state.fetchedComparisonOption)
      }

      const { keyword, ...conditionParams } = props.condition
      const baseParams = {
        ...conditionParams
      }
      const params = buildConditions(baseParams, comparisonOption);

      if (comparisonOption) {
        state.fetchedComparisonOption = comparisonOption
        state.comparisonData = {}
        state.loadingCompData = true
      } else {
        state.data = {}
        state.loading = true
        state.finish = false
      }

      state.dataSegmentType = params.segment_type
      state.dataShowType = params.show_type
      getScaleData(params)
        .then((res) => {
          if (res.data.code === 20000) {
            if (comparisonOption) {
              state.comparisonData = res.data.data
            } else {
              state.data = res.data.data
              state.finish = true

              // scroll
              document
                .getElementById('scale-index')
                .scrollIntoView({ behavior: 'smooth' })
            }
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
      const baseParams = {
        ...conditionParams,
        dl_type: type
      }
      const params = buildConditions(baseParams, comparisonOption);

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

function buildConditions(params, comparisonOption) {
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
