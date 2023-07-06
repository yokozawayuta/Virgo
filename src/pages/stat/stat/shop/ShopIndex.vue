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
    <el-row v-if="finish && !loading">
      <el-col :span="6" v-if="!isSimple">
        <Total
          :title="
            dataShowType === 'sales'
              ? $t('$hotShop_index8')
              : $t('$hotShop_index16')
          "
          :value="
            dataShowType === 'sales'
              ? numFormat(data.summary.category_total / 1000)
              : numFormat(data.summary.category_total)
          "
        ></Total>
      </el-col>

      <el-col :span="6">
        <Total
          :title="
            dataShowType === 'sales'
              ? $t('$hotShop_index9')
              : $t('$hotShop_index12')
          "
          :value="
            dataShowType === 'sales'
              ? numFormat(data.summary.top_total / 1000)
              : numFormat(data.summary.top_total)
          "
        ></Total>
      </el-col>

      <el-col :span="6" v-if="!isSimple">
        <Total
          :title="$t('$hotShop_index4')"
          :value="getShare(data.summary.top_share)"
        ></Total>
      </el-col>

      <el-col :span="6">
        <Total
          :title="isSimple ? $t('$hotShop_index10') : $t('$hotShop_index11')"
          :value="numFormat(data.summary.avg_price)"
        ></Total>
      </el-col>
    </el-row>

    <Table2
      v-if="finish && !loading"
      :data="data"
      :showType="dataShowType"
      @download="handleDownload"
      :isTag="isTag"
      :isSimple="isSimple"
      :market="condition.market"
      @refresh="getData"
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
import { numFormat, getShare } from 'src/util/numFormat.js'

import ConditionFrame from 'src/components/ConditionFrame'
import DateRange from 'src/components/DateRange'
import NStatSelect from 'src/components/NStatSelect'
import ResultFrame from 'src/components/ResultFrame'

import Total from '../../component/Total'
import Table2 from './Table2'
export default {
  name: 'TrendIndex',
  components: {
    ConditionFrame,
    ResultFrame,
    NStatSelect,
    Table2,
    Total,
    DateRange
  },
  props: { condition: {}, isTag: {}, isSimple: {} },
  setup(props) {
    const showType = [
      {
        value: 'sales',
        label: $t('$trend_index10')
      },
      {
        value: 'num',
        label: $t('$trend_index11')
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
        date_end: conditionState.date_end,
        show_type: conditionState.show_type,
        segment_type: 'shop'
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
        date_start: conditionState.date_start,
        date_end: conditionState.date_end,
        show_type: conditionState.show_type,
        segment_type: 'shop',
        dl_type: type
      }
      NDownLoad(params, STAT_URL.GETTRENDDATA, type)
    }
    return {
      showType,
      ...toRefs(state),
      ...toRefs(conditionState),
      getData,
      handleDownload,
      getDateRange,
      getShare,
      numFormat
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
