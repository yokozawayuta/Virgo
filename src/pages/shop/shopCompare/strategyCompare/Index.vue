<template>
  <div class="main-box">
    <ConditionFrame icon="fas fa-sliders-h">
      <el-form label-width="120px" label-position="left" class="shop-form">
        <el-form-item label="期間選択">
           <DateRange
            v-model:startMonth="dateStart"
            v-model:endMonth="dateEnd"
            :monthArr="monthOption"
          />
        </el-form-item>
         <el-form-item label="ジャンル">
          <CategoryCascade :cidPath="cid_path" @callback="getCategory"></CategoryCascade>
        </el-form-item>
        <NButton colorType="blue" @click="getData">検索</NButton>
      </el-form>
    </ConditionFrame>
    <ResultFrame>
      <div v-loading="loading">
        <ChartTable
          :data="result"
          type="day"
          :key="chartKey"
          @download="handleDownload"
        ></ChartTable>
        <div class="q-mt-md">
            <MonthTable :data="result" @download="handleDownload"></MonthTable>
        </div>

      </div>
    </ResultFrame>
  </div>
</template>
<script>
import ConditionFrame from 'src/components/ConditionFrame'
import ResultFrame from 'src/components/ResultFrame'
import { useRoute } from 'vue-router'
import { reactive, toRefs, onMounted } from 'vue'
import { getStrategyCompare, SHOP_URL } from 'src/api/shop.js'
import DateRange from 'src/components/DateRange'
import ChartTable from './ChartTable'
import NButton from 'src/components/NButton'
import { NDownLoad } from 'src/util/download'
import MonthTable from '../shopTrend/MonthTable'
import { getMonthsInRange } from 'src/util/date.js'
import CategoryCascade from 'src/components/CategoryCascade'
export default {
  name: 'Index',
  components: {
    ConditionFrame,
    ResultFrame,
    ChartTable,
    NButton,
    DateRange,
    MonthTable,
    CategoryCascade
  },
  setup() {
    const route = useRoute()
    const state = reactive({
      dateStart: '',
      dateEnd: '',
      result: null,
      loading: false,
      chartKey: 0,
      cid_path: route.query?.cid_path
    })

    function getCategory(category) {
      state.cid_path = category
    }
    function getData() {
      const params = {
        market: route.query?.Cpage || 'rakuten',
        platform_shop_codes: [route.query?.platform_shop_codes],
        date_start: state.dateStart,
        date_end: state.dateEnd,
        date_type: 'day',
        fields: ['salse']
      }
      state.loading = true
      if (state.result) {
        state.result = null
      }
      getStrategyCompare(params)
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
        platform_shop_codes: [route.query?.platform_shop_codes],
        date_start: state.dateStart,
        date_end: state.dateEnd,
        date_type: 'day',
        fields: ['salse']
      }
      NDownLoad(params, SHOP_URL.GETSHOPTRENDSALES, type)
    }

    function geneMonthOption() {
      const now = new Date()
      const last14Month = new Date()
      last14Month.setMonth(last14Month.getMonth() - 14)
      state.monthOption = getMonthsInRange(last14Month, now)
      state.dateStart = state.monthOption[state.monthOption.length - 2]
      state.dateEnd = state.monthOption[state.monthOption.length - 1]
    }
    geneMonthOption()
    return {
      ...toRefs(state),
      getData,
      handleDownload,
      getCategory
    }
  }
}
</script>
<style lang="scss" scoped></style>
