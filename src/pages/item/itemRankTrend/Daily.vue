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
          @click="fetchDailyData()"
        >
          {{ $t('$search') }}
        </NButton>
      </div>
    </el-form>
  </ConditionFrame>
  <ResultFrame>
    <div v-loading="loading">
      <div class="q-mb-md">
        <ItemChartDailyRanking
          :data="result"
          :key="chartKey"
          @download="handleDownload"
        ></ItemChartDailyRanking>
      </div>
      <div class="q-mb-md">
        <ItemChartDailyPrice
          :data="result"
          :key="chartKey + 1"
          @download="handleDownload"
        ></ItemChartDailyPrice>
      </div>
      <div class="q-mb-md">
        <DetailTable :data="result" @download="handleDownload"></DetailTable>
      </div>
      <TitleTable :data="result" @download="handleDownload"></TitleTable>
    </div>
  </ResultFrame>
</template>
<script>
import { defineComponent, reactive, toRefs, onMounted } from 'vue'
import { useRoute } from 'vue-router'

import {
  getItemTrendDetail,
  ITEM_URL,
  RESPONSE_CODE_SUCCESS
} from 'src/api/item.js'
import { NDownLoad } from 'src/util/download'
import { initDate } from 'src/pages/shop/commonJs/date.js'

import ConditionFrame from 'src/components/ConditionFrame'
import ResultFrame from 'src/components/ResultFrame'
import NDatePicker from 'src/components/form/NDatePicker'
import NButton from 'src/components/NButton'

import ItemChartDailyPrice from 'src/components/pages/item/ItemChartDailyPrice'
import ItemChartDailyRanking from 'src/components/pages/item/ItemChartDailyRanking'

import DetailTable from 'src/pages/item/itemRankTrend/ItemDetailTable'
import TitleTable from 'src/pages/item/itemRankTrend/ItemTitleTable'

export default defineComponent({
  components: {
    ConditionFrame,
    ResultFrame,
    NDatePicker,
    NButton,
    ItemChartDailyRanking,
    ItemChartDailyPrice,
    DetailTable,
    TitleTable
  },
  props: {
    parentState: {
      default: [
        {
          unique_item_codes: []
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
      loading: false,
      ...initDate()
    })

    const fetchDailyData = () => {
      const params = {
        market: state.market,
        unique_item_code: state.unique_item_codes[0],
        date_start: state.dateStart,
        date_end: state.dateEnd
      }
      state.loading = true
      if (state.result) {
        state.result = null
      }
      getItemTrendDetail(params)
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

    const handleDownload = (type) => {
      const params = {
        market: state.market,
        unique_item_codes: state.unique_item_codes,
        date_type: 'day',
        date_start: state.dateStart,
        date_end: state.dateEnd,
        dl_type: type
      }
      NDownLoad(params, ITEM_URL.GETITEMTRENDDETAIL, type)
    }

    initDate()
    onMounted(() => {
      fetchDailyData()
    })
    return {
      fetchDailyData,
      handleDownload,
      ...toRefs(state)
    }
  }
})
</script>
