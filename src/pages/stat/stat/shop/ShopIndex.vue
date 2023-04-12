<template>
  <ConditionFrame>
    <el-row>
       <el-col :span="3">
        <p class="dateRange">{{$t('$trend_index16')}}</p>
        <DateRange
          :vertical="true"
          v-model:startMonth="date_start"
          v-model:endMonth="date_end"
          :monthArr="monthOption"
      /></el-col>

      <el-col :span="3" :offset="1">
        <NStatSelect
          v-model="show_type"
          :dataList="showType"
          :size="3"
          :title="$t('$trend_index17')"
          Id="showType"
        ></NStatSelect
      ></el-col>
    </el-row>
    <div class="search-btn">
      <span @click="getData">{{ $t('$search') }}</span>
    </div>
  </ConditionFrame>
  <ResultFrame :loading="loading">
    <el-row  v-if="finish && !loading">
      <el-col :span="6" v-if="!isSimple">
        <Total
          :title="$t('$hotShop_index8')"
          :value="data.summary.category_total"
        ></Total>
      </el-col>

      <el-col :span="6">
        <Total :title="dataShowType === 'sales' ? $t('$hotShop_index9') : $t('$hotShop_index12')" :value="data.summary.top_total"></Total>
      </el-col>

      <el-col :span="6" v-if="!isSimple">
        <Total :title="$t('$hotShop_index4')" :value="data.summary.top_share"></Total>
      </el-col>

      <el-col :span="6">
        <Total :title="isSimple ? $t('$hotShop_index10'):$t('$hotShop_index11')" :value="data.summary.avg_price"></Total>
      </el-col>

    </el-row>

    <Table2
      v-if="finish && !loading"
      :data="data"
      :showType="dataShowType"
      @download="handleDownload"
      :isTag="isTag"
      :isSimple="isSimple"
    ></Table2>
  </ResultFrame>
</template>
<script>
import ConditionFrame from 'src/components/ConditionFrame'
import ResultFrame from 'src/components/ResultFrame'
import NStatSelect from 'src/components/NStatSelect'
import DateRange from 'src/components/DateRange'
import Table2 from './Table2'
import { getMonthsInRange } from 'src/util/date.js'
import { getTrendData, getDateRange as getDateRangeApi, dlTrendDataByHref, dlTrendData } from 'src/api/stat.js'
import { reactive, toRefs, onMounted } from 'vue'
import { isSupported } from 'src/api/makerGrowth'
import { CODE } from 'src/api/code.js'
import { $t } from 'src/boot/i18n'
import store from 'src/store/index.js'
import Total from '../../component/Total'
const download = require('downloadjs')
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
          console.log(1)
          state.loading = false
        })
    }
    async function getDateRange() {
      let market = ''
      if (props.condition.market === 'amazontree') {
        market = 'amazon'
      } else {
        market = props.condition.market
      }
      await getDateRangeApi({ market: market || 'rakuten' }).then((res) => {
        if (res.data.code === 20000) {
          const startMonth = new Date(res.data.data.startMonth)
          const endMonth = new Date(res.data.data.endMonth)
          state.monthOption = getMonthsInRange(startMonth, endMonth)
          if (state.monthOption.length >= 2) {
            conditionState.date_start = state.monthOption[state.monthOption.length - 2]
            conditionState.date_end = state.monthOption[state.monthOption.length - 1]
          } else if (state.monthOption.length >= 1) {
            conditionState.date_start = state.monthOption[state.monthOption.length - 1]
            conditionState.date_end = state.monthOption[state.monthOption.length - 1]
          }
          state.conditionFinish = true
        }
      })
    }

    function handleDownload(type) {
      const params = {
        ...props.condition,
        show_type: conditionState.show_type,
        sort_type: conditionState.sort_type,
        segment_type: 'shop',
        dl_type: type
      }
      if (!isSupported('ArrayBuffer') || !isSupported('Blob')) {
        dlTrendDataByHref(params)
      } else {
        dlTrendData(params).then((resp) => {
          try {
            let data = {}
            const res = resp.data
            const enc = new TextDecoder('utf-8')
            data = JSON.parse(enc.decode(new Uint8Array(res))) || {}
            if (data?.code) {
              if (
                data.code === CODE.DATE_NO_AUTH ||
                data.code === CODE.CID_NO_AUTH ||
                data.code === CODE.PARAMSERROR
              ) {
                store.commit('example/setError', $t('$paramsInValid'))
              } else if (data.code === CODE.DL_NO_AUTH) {
                store.commit('example/setError', data.message)
              }
              return
            }
          } catch {
            const arrayBufferView = new Uint8Array(resp.data)
            if (type === 'csv') {
              download(
                new Blob([resp.data], { type: 'text/csv;charset=utf-8' }),
                new Date().getTime() + '.csv'
              )
            } else if (type === 'xls') {
              const result = new Blob([arrayBufferView], {
                type: 'application/vnd.ms-excel;charset=utf-8'
              })
              download(result, new Date().getTime() + '.xlsx')
            }
          }
        })
      }
    }

    onMounted(async () => {
      await getDateRange()
      getData()
    })
    return {
      showType,
      ...toRefs(state),
      ...toRefs(conditionState),
      getData,
      handleDownload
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
