<template>
  <div class="main-box">
    <ConditionFrame icon="fas fa-sliders-h">
      <el-form label-width="120px" label-position="left" class="shop-form">
        <el-form-item :label="$t('$shop_compareShop_20')">
          <NDatePicker v-model="dateStart"></NDatePicker>
          &nbsp;〜&nbsp;
          <NDatePicker v-model="dateEnd"></NDatePicker>
        </el-form-item>
        <div class="b-flex">
          <NButton colorType="blue" @click.stop="getData">
            {{ $t('$shop_compareShop_15') }}
          </NButton>
        </div>
      </el-form>
    </ConditionFrame>
    <div class="date-tootip">{{ $t('$compare_info5') }}</div>
    <ResultFrame>
      <div v-loading="loading">
        <Chart
          :data="result"
          type="day"
          :key="'day' + chartKey"
          @download="handleDownload"
        ></Chart>
      </div>
    </ResultFrame>
  </div>
</template>
<script>
import { reactive, toRefs, onMounted } from 'vue'
import { useRoute } from 'vue-router'

import { getShopTrendSales, SHOP_URL } from 'src/api/shop.js'
import { NDownLoad } from 'src/util/download'

import ConditionFrame from 'src/components/ConditionFrame'
import NButton from 'src/components/NButton'
import ResultFrame from 'src/components/ResultFrame'
import NDatePicker from 'src/components/form/NDatePicker'

import { disabledDate, initDate } from '../../commonJs/date.js'
import { getCompareShop } from '../../list/compare/compare'
import Chart from './Chart'
export default {
  name: 'Index',
  components: {
    ConditionFrame,
    ResultFrame,
    NDatePicker,
    Chart,
    NButton
  },
  setup() {
    const route = useRoute()
    const state = reactive({
      ...initDate(route.query?.Cpage || 'rakuten'),
      result: null,
      loading: false,
      chartKey: 0,
      platform_shop_codes: []
    })

    const result = getCompareShop(
      (route.query?.Cpage || 'rakuten') + 'NewShopIds'
    )
    result.forEach((item) => {
      state.platform_shop_codes.push(item.platform_shop_code)
    })

    function getData() {
      const params = {
        market: route.query?.Cpage || 'rakuten',
        platform_shop_codes: state.platform_shop_codes,
        date_start: state.dateStart,
        date_end: state.dateEnd,
        date_type: 'day',
        request_page: 'compare'
      }
      state.loading = true
      if (state.result) {
        state.result = null
      }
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
        platform_shop_codes: state.platform_shop_codes,
        date_start: state.dateStart,
        date_end: state.dateEnd,
        date_type: 'day',
        request_page: 'compare',
        dl_type: type
      }
      NDownLoad(params, SHOP_URL.GETSHOPTRENDSALES, type)
    }

    return {
      ...toRefs(state),
      getData,
      handleDownload,
      disabledDate
    }
  }
}
</script>
<style lang="scss" scoped>
.date-tootip {
  margin-left: 10px;
}
</style>
