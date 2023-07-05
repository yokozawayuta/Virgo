<template>
  <ConditionFrame>
    <el-row>
      <el-col :span="3" style="min-width: 150px">
        <p class="dateRange">{{ $t('$trend_index16') }}</p>
        <DateRange
          :vertical="true"
          v-model:startMonth="date_start"
          v-model:endMonth="date_end"
          :monthArr="monthOption"
        />
      </el-col>

      <el-col :span="3" style="min-width: 150px">
        <NStatSelect
          v-model="show_type"
          :dataList="showType"
          :size="3"
          :title="$t('$trend_index17')"
          Id="showType"
        ></NStatSelect>
      </el-col>
    </el-row>
    <div class="search-btn">
      <span @click="getData">{{ $t('$search') }}</span>
    </div>
  </ConditionFrame>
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

import {
  getScaleData,
  getDateRange as getDateRangeApi,
  STAT_URL
} from 'src/api/stat.js'
import { $t } from 'src/boot/i18n'
import { getMonthsInRange } from 'src/util/date.js'
import { NDownLoad } from 'src/util/download'

import ConditionFrame from 'src/components/ConditionFrame'
import DateRange from 'src/components/DateRange'
import NStatSelect from 'src/components/NStatSelect'
import ResultFrame from 'src/components/ResultFrame'

import Bar1 from './Bar1'
import Pie1 from './Pie1'
import Table1 from './Table1'

export default {
  name: 'TrendIndex',
  components: {
    ConditionFrame,
    ResultFrame,
    NStatSelect,
    DateRange,
    Bar1,
    Pie1,
    Table1
  },
  props: { condition: {}, isSimple: {} },
  emits: ['research'],
  setup(props, { emit }) {
    const showType = [
      {
        value: 'sales',
        label: $t('$trend_table4')
      },
      {
        value: 'num',
        label: $t('$trend_table8')
      }
    ]

    const conditionState = reactive({
      show_type: 'sales',
      date_start: '',
      date_end: ''
    })

    const state = reactive({
      loading: false,
      finish: false,
      conditionFinish: false,

      monthOption: [],

      data: {},
      dataShowType: ''
    })

    function getData() {
      const params = {
        ...props.condition,
        segment_type: 'category',
        date_start: conditionState.date_start,
        date_end: conditionState.date_end,
        show_type: conditionState.show_type === 'num' ? 'hot_item_num' : 'sales'
      }
      state.data = {}
      state.dataShowType = conditionState.show_type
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

    async function getDateRange() {
      let market = ''
      market = props.condition.market
      await getDateRangeApi({ market: market || 'rakuten' }).then((res) => {
        if (res.data.code === 20000) {
          const startMonth = new Date(res.data.data.startMonth)
          const endMonth = new Date(res.data.data.endMonth)
          state.monthOption = getMonthsInRange(startMonth, endMonth)
          if (state.monthOption.length >= 2) {
            conditionState.date_start =
              state.monthOption[state.monthOption.length - 2]
            conditionState.date_end =
              state.monthOption[state.monthOption.length - 1]
          } else if (state.monthOption.length >= 1) {
            conditionState.date_start =
              state.monthOption[state.monthOption.length - 1]
            conditionState.date_end =
              state.monthOption[state.monthOption.length - 1]
          }
          state.conditionFinish = true
        }
      })
    }

    function handleDownload(type) {
      const params = {
        ...props.condition,
        segment_type: 'category',
        date_start: conditionState.date_start,
        date_end: conditionState.date_end,
        show_type:
          conditionState.show_type === 'num' ? 'hot_item_num' : 'sales',
        dl_type: type
      }
      if (conditionState.segment_type === 'maker') {
        params.sort_type = conditionState.sort_type
      }
      if (conditionState.segment_type === 'price_segment') {
        params.price_segment_num = conditionState.price_segment_num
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
      showType,
      ...toRefs(state),
      ...toRefs(conditionState),
      getData,
      handleDownload,
      handleResearch,
      title,
      getDateRange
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
