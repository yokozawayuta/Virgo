<template>
  <ConditionFrame icon="fas fa-sliders-h">
    <el-form label-width="120px" label-position="left" class="shop-form">
      <el-form-item :label="$t('$logDate')">
        <NDatePicker v-model="dateStart"></NDatePicker>
        &nbsp;~&nbsp;
        <NDatePicker v-model="dateEnd"></NDatePicker>
      </el-form-item>
      <div class="b-flex">
        <!-- prettier-ignore -->
        <NButton
          colorType="blue"
          @click="fetchDailyData(); fetchDailyPrice()"
        >
          {{ $t('$search') }}
        </NButton>
      </div>
    </el-form>
  </ConditionFrame>
  <ResultFrame>
    <div v-loading="loading">
      <div class="q-mb-md">
        <ChartRanking
          type="day"
          :data="result"
          :key="chartKey"
          @download="handleDownload"
        ></ChartRanking>
      </div>
      <div class="q-mb-md">
        <ChartPrice
          type="day"
          :data="resultPrice"
          :key="chartKey + 1"
          @download="handleDownload"
        ></ChartPrice>
      </div>
      <div class="q-mb-md">
        <DetailTable :data="result" @download="handleDownload"></DetailTable>
      </div>
      <TitleTable :data="result" @download="handleDownload"></TitleTable>
    </div>
  </ResultFrame>
</template>
<script>
// refer to shop > shopCompare > shopTrend > DayTrend.vue
import { defineComponent, reactive, toRefs, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { initDate } from '../../shop/commonJs/date.js'
import {
  getItemsTrendRank,
  getItemTrendDetail,
  ITEM_URL,
  RESPONSE_CODE_SUCCESS
} from 'src/api/item.js'
import ConditionFrame from 'src/components/ConditionFrame'
import ResultFrame from 'src/components/ResultFrame'
import NDatePicker from 'src/components/form/NDatePicker'
import NButton from 'src/components/NButton'
import { NDownLoad } from 'src/util/download'
import ChartRanking from './ChartRanking'
import ChartPrice from './ChartPrice'
import DetailTable from './DetailTable'
import TitleTable from './TitleTable'

export default defineComponent({
  components: {
    ConditionFrame,
    ResultFrame,
    NDatePicker,
    NButton,
    ChartRanking,
    ChartPrice,
    DetailTable,
    TitleTable
  },
  props: {
    parentState: {
      default: [
        {
          unique_item_codes: ['1#:@book#:@17426878'] // (ex.)['1#:@book#:@17426878']
        }
      ]
    }
  },
  setup(prop, { emit }) {
    const route = useRoute()
    const state = reactive({
      market: route.query?.Cpage || 'rakuten',
      unique_item_codes: prop.parentState.unique_item_codes,
      result: null,
      resultPrice: null,
      chartKey: 0,
      ...initDate(),
      loading: false
    })

    const fetchDailyData = () => {
      const params = {
        market: state.market,
        unique_item_codes: state.unique_item_codes,
        date_type: 'day',
        date_start: state.dateStart,
        date_end: state.dateEnd
      }
      state.loading = true
      if (state.result) {
        state.result = null
      }
      getItemsTrendRank(params)
        .then((res) => {
          if (res.data.code === RESPONSE_CODE_SUCCESS) {
            state.chartKey++
            state.result = res.data.data
          }
        })
        .finally(() => {
          state.loading = false
        })
    }

    const fetchDailyPrice = () => {
      const params = {
        market: state.market,
        unique_item_code: state.unique_item_codes[0],
        date_start: state.dateStart,
        date_end: state.dateEnd,
        date_type: 'day'
      }
      state.loading = true
      if (state.result) {
        state.resultPrice = null
      }
      getItemTrendDetail(params)
        .then((res) => {
          if (res.data.code === RESPONSE_CODE_SUCCESS) {
            state.chartKey++
            state.resultPrice = res.data.data
          }
        })
        .finally(() => {
          state.loading = false
        })
    }

    const handleDownload = (type) => {
      const params = {
        market: state.market,
        unique_item_codes: state.unique_item_codes,
        date_type: 'day',
        date_start: state.dateStart,
        date_end: state.dateEnd,
        dl_type: type
      }
      NDownLoad(params, ITEM_URL.GETITEMSTRENDRANK, type)
    }

    initDate()
    onMounted(() => {
      fetchDailyData()
      fetchDailyPrice()
    })
    return {
      fetchDailyData,
      fetchDailyPrice,
      handleDownload,
      ...toRefs(state)
    }
  }
})
</script>
