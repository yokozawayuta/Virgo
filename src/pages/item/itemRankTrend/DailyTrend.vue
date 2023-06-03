<template>
  {{ parentState }}
  <ConditionFrame icon="fas fa-sliders-h">
    <el-form label-width="120px" label-position="left" class="shop-form">
      <el-form-item label="日時">
        <NDatePicker v-model="dateStart"></NDatePicker>
        &nbsp;~&nbsp;
        <NDatePicker v-model="dateEnd"></NDatePicker>
      </el-form-item>
      <div class="b-flex">
        <NButton colorType="blue" @click="fetchDailyData">検索</NButton>
      </div>
    </el-form>
  </ConditionFrame>
  <ResultFrame>
    <div v-loading="loading">
      <div class="q-mb-md">
        <Chart
          type="day"
          :data="result"
          :key="chartKey"
          @download="handleDownload"
        ></Chart>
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
// import { RESPONSE_CODE_SUCCESS } from 'src/api/item.js'
import ConditionFrame from 'src/components/ConditionFrame'
import ResultFrame from 'src/components/ResultFrame'
import NDatePicker from 'src/components/form/NDatePicker'
import NButton from 'src/components/NButton'
import { NDownLoad } from 'src/util/download'
import Chart from './Chart'
import TitleTable from './TitleTable'

export default defineComponent({
  components: {
    ConditionFrame,
    ResultFrame,
    NDatePicker,
    NButton,
    Chart,
    TitleTable
  },
  props: {
    parentState: {
      default: []
    }
  },
  setup() {
    const route = useRoute()
    const state = reactive({
      result: null,
      chartKey: 0,
      ...initDate(),
      loading: false
    })
    const handleDownload = (type) => {
      const params = {
        market: route.query?.Cpage || 'rakuten'
      }
      NDownLoad(params, 'API_URL_HERE', type)
    }
    const fetchDailyData = () => {
      // const params = {
      //   market: route.query?.Cpage || 'rakuten',
      //   platform_shop_codes: state.platform_shop_codes,
      //   date_start: state.dateStart,
      //   date_end: state.dateEnd,
      //   date_type: 'day',
      //   request_page: '' // (ex.)compare
      // }
      // state.loading = true
      // if (state.result) {
      //   state.result = null
      // }
      // getSOMETHING_FROM_API(params)
      //   .then((res) => {
      //     if (res.data.code === RESPONSE_CODE_SUCCESS) {
      //       //
      //     }
      //   })
      //   .finally(() => {
      //     state.loading = false
      //   })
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
