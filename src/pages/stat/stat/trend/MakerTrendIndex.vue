<template>
  <ConditionFrame>
    <el-row>
      <el-col :span="3">
        <p class="dateRange">{{ $t('$trend_index16') }}</p>
        <DateRange
          :vertical="true"
          v-model:startMonth="date_start"
          v-model:endMonth="date_end"
          :monthArr="monthOption"
        />
      </el-col>
    </el-row>
    <div class="search-btn">
      <span @click="getData">{{ $t('$search') }}</span>
    </div>
  </ConditionFrame>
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
      class="q-mt-md"
    ></Line4>
    <Table2
      v-if="!isSimple && finish && !loading"
      :data="data"
      :showType="dataShowType"
      @download="handleDownload"
      class="q-mt-md"
    ></Table2>
  </ResultFrame>
</template>
<script>
import { reactive, toRefs } from 'vue'

import {
  getTrendData,
  getDateRange as getDateRangeApi,
  STAT_URL
} from 'src/api/stat.js'
import { $t } from 'src/boot/i18n'
import { getMonthsInRange } from 'src/util/date.js'
import { NDownLoad } from 'src/util/download'

import ConditionFrame from 'src/components/ConditionFrame'
import DateRange from 'src/components/DateRange'
import ResultFrame from 'src/components/ResultFrame'

import Line3 from './Line3'
import Line4 from './Line4'
import Table2 from './Table2'

export default {
  name: 'TrendIndex',
  components: {
    ConditionFrame,
    ResultFrame,
    DateRange,
    Line3,
    Line4,
    Table2
  },
  props: { condition: {}, isSimple: {} },
  setup(props) {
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

        date_start: conditionState.date_start,
        date_end: conditionState.date_start,
        show_type: conditionState.show_type === 'num' ? 'hot_item_num' : 'sales'
      }
      params.segment_type = 'tag'
      state.data = {}
      state.dataShowType = conditionState.show_type
      state.loading = true
      state.finish = false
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

    async function getDateRange() {
      await getDateRangeApi({
        market: props.condition?.market || 'rakuten'
      }).then((res) => {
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

        date_start: conditionState.date_start,
        date_end: conditionState.date_start,
        show_type:
          conditionState.show_type === 'num' ? 'hot_item_num' : 'sales',
        dl_type: type
      }
      params.segment_type = 'tag'
      if (conditionState.segment_type === 'maker') {
        alert(1)
        params.sort_type = conditionState.sort_type
      }
      if (conditionState.segment_type === 'price_segment') {
        alert(2)
        params.price_segment_num = conditionState.price_segment_num
      }

      NDownLoad(params, STAT_URL.GETTRENDDATA, type)
    }

    return {
      showType,
      ...toRefs(state),
      ...toRefs(conditionState),
      getData,
      handleDownload,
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
</style>
