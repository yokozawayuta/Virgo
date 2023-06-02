<template>
  <ConditionFrame icon="fas fa-sliders-h">
    <el-form label-width="120px" label-position="left">
      <el-form-item label="期間選択" class="shop-form">
        <DateRange
          v-model:startMonth="dateStart"
          v-model:endMonth="dateEnd"
          :monthArr="monthOption"
        />
      </el-form-item>
      <div class="b-flex">
        <NButton colorType="blue" @click="fetchMonthlyData">検索</NButton>
      </div>
    </el-form>
  </ConditionFrame>
  <ResultFrame>
    <div v-loading="loading">
      <div class="q-mb-md">
        <Chart
          type="month"
          :data="result"
          :key="chartKey"
          @download="handleDownload"
        ></Chart>
      </div>
    </div>
  </ResultFrame>
</template>
<script>
// refer to shop > shopCompare > shopTrend > MonthTrend.vue
import { defineComponent, reactive, toRefs, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { getMonthsInRange } from 'src/util/date.js'
import { NDownLoad } from 'src/util/download'
// import { RESPONSE_CODE_SUCCESS } from 'src/api/item.js'
import ConditionFrame from 'src/components/ConditionFrame'
import ResultFrame from 'src/components/ResultFrame'
import NButton from 'src/components/NButton'
import DateRange from 'src/components/DateRange'
import Chart from './Chart'

export default defineComponent({
  name: 'ItemRankTrendMonthlyTrend',
  components: {
    ConditionFrame,
    ResultFrame,
    NButton,
    DateRange,
    Chart
    // MonthTable
  },
  props: {},
  setup() {
    const route = useRoute()
    const state = reactive({
      dateStart: '',
      dateEnd: '',
      loading: false,
      result: null,
      chartKey: 0,
      monthOption: []
    })

    function handleDownload(type) {
      const params = {
        market: route.query?.Cpage || 'rakuten',
        platform_shop_codes: state.platform_shop_codes,
        date_start: state.dateStart,
        date_end: state.dateEnd,
        date_type: 'month',
        request_page: 'compare',
        dl_type: type
      }
      NDownLoad(params, 'API_URL_HERE', type)
    }

    const geneMonthOption = () => {
      const monthRange = '' // get range from the others
      state.monthOption = getMonthsInRange(monthRange.start, monthRange.end)
      state.dateStart = state.monthOption[0]
      state.dateEnd = state.monthOption[state.monthOption.length - 1]
    }

    const fetchMonthlyData = () => {
      // const params = {
      //   market: route.query?.Cpage || 'rakuten',
      //   date_start: state.dateStart,
      //   date_end: state.dateEnd,
      //   date_type: 'month',
      //   request_page: '' // (ex.)compare
      // }
      // state.loading = true
      // if (state.result) {
      //   state.result = null
      // }
      // get_SOMETHING_FROM_API(params)
      //   .then((res) => {
      //     if (res.data.code === RESPONSE_CODE_SUCCESS) {
      //       state.chartKey++
      //       state.result = res.data.data
      //     }
      //   })
      //   .finally(() => {
      //     state.loading = false
      //   })
    }

    geneMonthOption()

    onMounted(() => {
      fetchMonthlyData()
    })

    return {
      handleDownload,
      ...toRefs(state)
    }
  }
})
</script>
<style scoped lang="scss"></style>
