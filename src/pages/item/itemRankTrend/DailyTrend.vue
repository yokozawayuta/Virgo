<template>
  {{ parentState }}
  <ConditionFrame icon="fas fa-sliders-h">
    <el-form label-width="120px" label-position="left" class="shop-form">
      <el-form-item :label="$t('$logDate')">
        <NDatePicker v-model="dateStart"></NDatePicker>
        &nbsp;~&nbsp;
        <NDatePicker v-model="dateEnd"></NDatePicker>
      </el-form-item>
      <div class="b-flex">
        <NButton colorType="blue" @click="fetchDailyData">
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
      <!--ADD TITLE TRACK TABLE HERE!-->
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
  ITEM_URL,
  RESPONSE_CODE_SUCCESS
} from 'src/api/item.js'
import ConditionFrame from 'src/components/ConditionFrame'
import ResultFrame from 'src/components/ResultFrame'
import NDatePicker from 'src/components/form/NDatePicker'
import NButton from 'src/components/NButton'
import { NDownLoad } from 'src/util/download'
import ChartRanking from './ChartRanking'
import TitleTable from './TitleTable'

export default defineComponent({
  components: {
    ConditionFrame,
    ResultFrame,
    NDatePicker,
    NButton,
    ChartRanking,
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
          console.log(state.result)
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
    })
    return {
      fetchDailyData,
      handleDownload,
      ...toRefs(state)
    }
  }
})
</script>
<style scoped lang="scss"></style>
