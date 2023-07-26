<template>
  <div class="main-box" id="dayFrame">
    <ConditionFrame icon="fas fa-sliders-h">
      <el-form label-width="120px" label-position="left">
        <el-form-item :label="$t('$shop_detail_37')" class="shop-form">
          <DateRange
            v-model:startMonth="dateStart"
            v-model:endMonth="dateEnd"
            :monthArr="monthOption"
          />
        </el-form-item>
        <div class="b-flex">
          <NButton colorType="blue" @click.stop="scrollAndGetData">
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
          type="month"
          :key="'month' + chartKey"
          @download="handleDownload"
          @jump="handleJump"
        ></Chart>
        <TrendTable
          v-else
          :data="result"
          type="month"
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
import { getMonthsInRange } from 'src/util/date.js'
import { NDownLoad } from 'src/util/download'

import ConditionFrame from 'src/components/ConditionFrame'
import DateRange from 'src/components/DateRange'
import NButton from 'src/components/NButton'
import ResultFrame from 'src/components/ResultFrame'

import { getShopMonth } from '../../commonJs/date.js'
import { getCompareShop } from '../../list/compare/compare'
import Chart from './Chart'
import TrendTable from './Table'

export default {
  name: 'Index',
  components: {
    ConditionFrame,
    ResultFrame,
    DateRange,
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
      dateStart: '',
      dateEnd: '',
      result: null,
      loading: false,
      chartKey: 0,
      monthOption: []
    })

    function scrollAndGetData() {
      getData(true)
    }

    function getData(needScroll) {
      const params = {
        market: route.query?.Cpage || 'rakuten',
        platform_shop_codes: [
          decodeURIComponent(route.query?.platform_shop_code)
        ],
        date_start: state.dateStart,
        date_end: state.dateEnd,
        date_type: 'month',
        request_page: 'trend'
      }
      state.loading = true
      if (state.result) {
        state.result = null
      }

      emit('changeDataShowType')
      if (needScroll) {
        setTimeout(() => {
          scrollIntoView()
        }, 100)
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
        platform_shop_codes: [
          decodeURIComponent(route.query?.platform_shop_code)
        ],
        date_start: state.dateStart,
        date_end: state.dateEnd,
        date_type: 'month',
        request_page: 'trend',
        dl_type: type
      }
      NDownLoad(params, SHOP_URL.GETSHOPTRENDSALES, type)
    }

    function handleJump(date) {
      const params = {
        date,
        platform_shop_code: route.query?.platform_shop_code,
        type: 'month',
        Cpage: route.query?.Cpage || 'rakuten'
      }
      router.push({ name: 'trendDetail', query: { ...params } })
    }

    function geneMonthOption() {
      // const now = new Date()
      // const last14Month = new Date()
      // last14Month.setMonth(last14Month.getMonth() - 13)
      // state.monthOption = getMonthsInRange(last14Month, now)
      const monthRange = getCompareShop('shop-dateRange').monthRange
      state.monthOption = getMonthsInRange(monthRange.start, monthRange.end)
      state.dateStart = state.monthOption[0]
      state.dateEnd = getShopMonth(route.query?.Cpage || 'rakuten')
    }
    geneMonthOption()

    function scrollIntoView() {
      const element = document.getElementById('day' + 'Frame')
      element?.scrollIntoView()
    }
    return {
      ...toRefs(state),
      getData,
      handleDownload,
      handleJump,
      scrollAndGetData
    }
  }
}
</script>
<style lang="scss" scoped></style>
