<template>
  <div class="main-box">
    <ConditionFrame icon="fas fa-sliders-h">
      <el-form label-width="120px" label-position="left" class="shop-form">
        <el-form-item :label="$t('$shop_detail_1')">
          <div class="table-checkbox-header">
            <NDatePicker v-model="dateStart"></NDatePicker>
            <span class="b-margin10">〜</span>
            <NDatePicker v-model="dateEnd"></NDatePicker>
          </div>
        </el-form-item>
        <el-form-item :label="$t('$shop_detail_34')">
          <el-radio-group v-model="showType">
            <el-radio label="chart" size="">
              {{ $t('$shop_detail_35') }}
            </el-radio>
            <el-radio label="table" size="">
              {{ $t('$shop_detail_36') }}
            </el-radio>
          </el-radio-group>
        </el-form-item>
        <div class="b-flex">
          <NButton colorType="blue" @click.stop="getData">
            {{ $t('$shop_detail_2') }}
          </NButton>
        </div>
      </el-form>
    </ConditionFrame>
    <ResultFrame>
      <div v-loading="loading">
        <Chart
          v-if="dataShowType === 'chart'"
          :data="result"
          type="day"
          :key="'day' + chartKey"
          @download="handleDownload"
          @jump="handleJump"
        ></Chart>
        <TrendTable
          v-else
          :data="result"
          type="day"
          @download="handleDownload"
          @jump="handleJump"
        ></TrendTable>
      </div>
    </ResultFrame>
  </div>
</template>
<script>
import { reactive, toRefs, onMounted } from 'vue'
import { useRoute } from 'vue-router'

import { getShopTrendSales, SHOP_URL } from 'src/api/shop.js'
import router from 'src/router/index.js'
import { NDownLoad } from 'src/util/download'

import ConditionFrame from 'src/components/ConditionFrame'
import NButton from 'src/components/NButton'
import ResultFrame from 'src/components/ResultFrame'
import NDatePicker from 'src/components/form/NDatePicker'

import { disabledDate, initDate } from '../../commonJs/date.js'
import Chart from './Chart'
import TrendTable from './Table'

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
  props: {
    dataShowType: {}
  },
  setup(props, { emit }) {
    const route = useRoute()
    const state = reactive({
      ...initDate(route.query?.Cpage || 'rakuten'),
      showType: 'chart',
      result: null,
      loading: false,
      chartKey: 0
    })

    function getData() {
      const params = {
        market: route.query?.Cpage || 'rakuten',
        platform_shop_codes: [
          decodeURIComponent(route.query?.platform_shop_code)
        ],
        date_start: state.dateStart,
        date_end: state.dateEnd,
        date_type: 'day',
        request_page: 'trend'
      }
      state.loading = true
      if (state.result) {
        state.result = null
      }
      emit('changeDataShowType')
      getShopTrendSales(params)
        .then((res) => {
          if (res.data.code === 20000) {
            state.chartKey++
            state.result = res.data.data
          }
        })
        .catch(() => {})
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
        platform_shop_codes: [
          decodeURIComponent(route.query?.platform_shop_code)
        ],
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
