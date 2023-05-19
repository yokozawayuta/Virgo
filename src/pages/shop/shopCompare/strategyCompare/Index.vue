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
          <CategoryCascadeSales :cidPath="cid_path" @callback="getCategory" :platform_shop_codes="platform_shop_codes"></CategoryCascadeSales>
        </el-form-item>
        <div class="b-flex"><NButton colorType="blue" @click="getData">検索</NButton></div>
      </el-form>
    </ConditionFrame>
    <ResultFrame>
      <div v-loading="loading"  v-if="conditionFinish">
        <ChartTable
          :data="result"
          :key="chartKey"
          @download="handleDownload"
          :searchedCid="searchedCid"
          :category="categoryTitle"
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
import { reactive, toRefs } from 'vue'
import { getStrategyCompare, SHOP_URL } from 'src/api/shop.js'
import DateRange from 'src/components/DateRange'
import ChartTable from './ChartTable'
import NButton from 'src/components/NButton'
import { NDownLoad } from 'src/util/download'
import MonthTable from '../shopTrend/MonthTable'
import { getMonthsInRange } from 'src/util/date.js'
import CategoryCascadeSales from 'src/components/categoryCascadeSales'
import { getCompareShop } from '../../list/compare/compare'

export default {
  name: 'Index',
  components: {
    ConditionFrame,
    ResultFrame,
    ChartTable,
    NButton,
    DateRange,
    MonthTable,
    CategoryCascadeSales
  },
  setup() {
    const route = useRoute()
    const state = reactive({
      dateStart: '',
      dateEnd: '',
      result: null,
      categoryTitle: '',
      loading: false,
      chartKey: 0,
      cid_path: '',
      platform_shop_codes: [],
      searchedCid: '',
      conditionFinish: false
    })

    const result = getCompareShop((route.query?.Cpage || 'rakuten') + 'NewShopIds')
    result.forEach(item => {
      state.platform_shop_codes.push(item.platform_shop_code)
    })

    function getCategory(category) {
      //   state.cid_path = category
    //   state.categoryTitle = category.category_title
    }
    function getData() {
      state.searchedCid = state.cid_path
      const params = {
        market: route.query?.Cpage || 'rakuten',
        platform_shop_codes: state.platform_shop_codes,
        date_start: state.dateStart,
        date_end: state.dateEnd,
        cid_path: state.cid_path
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

    function initCondition() {
      if (route.query.date_start) {
        state.dateStart = route.query.date_start
      }
      if (route.query.date_end) {
        state.dateEnd = route.query.date_end
      }

      if (route.query?.cid_path) {
        state.cid_path = decodeURIComponent(route.query?.cid_path)
      }
    }

    initCondition()

    // function initData(category) {
    //   state.categoryTitle = category.category_title
    //   getData()
    // }

    function handleDownload(type) {
      const params = {
        market: route.query?.Cpage || 'rakuten',
        platform_shop_codes: state.platform_shop_codes,
        date_start: state.dateStart,
        date_end: state.dateEnd,
        cid_path: state.cid_path
      }
      NDownLoad(params, SHOP_URL.STRATEGYCOMPARE, type)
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
      // initData
    }
  }
}
</script>
<style lang="scss" scoped></style>
