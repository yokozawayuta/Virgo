<template>
  <div class="main-box">
    <ConditionFrame icon="fas fa-sliders-h">
      <el-form label-width="120px" label-position="left" class="shop-form">
        <el-form-item label="日時">
          <NDatePicker v-model="dateStart"  :disabled-date="disabledDate"></NDatePicker>
           &nbsp;~&nbsp;
          <NDatePicker v-model="dateEnd"  :disabled-date="disabledDate"></NDatePicker>
        </el-form-item>
        <el-form-item label="表示方法">
          <el-radio-group v-model="showType">
            <el-radio label="chart" size="">グラフ</el-radio>
            <el-radio label="table" size="">リスト</el-radio>
          </el-radio-group>
        </el-form-item>
        <div class="b-flex"><NButton colorType="blue" @click="getData">検索</NButton></div>
      </el-form>
    </ConditionFrame>
    <ResultFrame >
      <div v-loading="loading">
      <Chart v-if="dataShowType === 'chart'"  :data="result" type="day" :key="chartKey" @download="handleDownload" @jump="handleJump"></Chart>
      <TrendTable v-else  :data="result" type="day" @download="handleDownload" @jump="handleJump"></TrendTable>
      </div>
    </ResultFrame>
  </div>
</template>
<script>
import ConditionFrame from 'src/components/ConditionFrame'
import ResultFrame from 'src/components/ResultFrame'
import { useRoute } from 'vue-router'
import { reactive, toRefs, onMounted } from 'vue'
import NDatePicker from 'src/components/form/NDatePicker'
import { getShopTrendSales, SHOP_URL } from 'src/api/shop.js'
import Chart from './Chart'
import TrendTable from './Table'
import NButton from 'src/components/NButton'
import { NDownLoad } from 'src/util/download'

import { disabledDate, initDate } from '../../commonJs/date.js'
import router from 'src/router/index.js'
export default {
  name: 'Index',
  components: {
    ConditionFrame,
    ResultFrame,
    NDatePicker,
    Chart,
    NButton,
    TrendTable
  },
  setup() {
    const route = useRoute()
    const state = reactive({
      ...initDate(),
      showType: 'chart',
      result: null,
      loading: false,
      chartKey: 0,
      dataShowType: 'chart'
    })

    function getData() {
      const params = {
        market: route.query?.Cpage || 'rakuten',
        platform_shop_codes: [decodeURIComponent(route.query?.platform_shop_code)],
        date_start: state.dateStart,
        date_end: state.dateEnd,
        date_type: 'day',
        request_page: 'trend'
      }
      state.loading = true
      if (state.result) {
        state.result = null
      }
      state.dataShowType = state.showType
      getShopTrendSales(params)
        .then((res) => {
          if (res.data.code === 20000) {
            state.chartKey++
            state.result = res.data.data
          }
        })
        .finally(() => {
          state.loading = false
        })
    }

    onMounted(() => {
      getData()
    })

    function handleDownload(type) {
      const params = {
        market: route.query?.Cpage || 'rakuten',
        platform_shop_codes: [decodeURIComponent(route.query?.platform_shop_code)],
        date_start: state.dateStart,
        date_end: state.dateEnd,
        date_type: 'day',
        request_page: 'trend',
        dl_type: type
      }

      NDownLoad(params, SHOP_URL.GETSHOPTRENDSALES, type)
    }

    function handleJump(date) {
      const params = {
        date,
        platform_shop_code: route.query?.platform_shop_code,
        type: 'day',
        Cpage: route.query?.Cpage || 'rakuten'
      }
      router.push({ name: 'trendDetail', query: { ...params } })
    }

    initDate()
    return {
      ...toRefs(state),
      getData,
      handleDownload,
      handleJump,
      disabledDate
    }
  }
}
</script>
<style lang="scss" scoped></style>
