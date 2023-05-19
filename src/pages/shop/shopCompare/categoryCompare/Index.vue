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
          <CategoryCascadeSales :cidPath="cid_path" @callback="getCategory" :platform_shop_codes="platform_shop_codes" date_start="2022-01" date_end="2022-10"></CategoryCascadeSales>
        </el-form-item>
        <div class="b-flex"><NButton colorType="blue" @click="getData">検索</NButton></div>
      </el-form>
    </ConditionFrame>
    <ResultFrame>
      <div v-loading="loading" v-if="Object.keys(result).length>0">
        <Chart :data="result" :searchCategory="searchCategory" @jumpToStrategy="jumpToStrategy" @next="searchNext"></Chart>
      </div>
    </ResultFrame>
  </div>
</template>
<script>
import ConditionFrame from 'src/components/ConditionFrame'
import ResultFrame from 'src/components/ResultFrame'
import { useRoute } from 'vue-router'
import { reactive, toRefs, onMounted } from 'vue'
import { SHOP_URL, getShopScaleSales } from 'src/api/shop/shop.js'
import DateRange from 'src/components/DateRange'
import Chart from './Chart'
import NButton from 'src/components/NButton'
import { NDownLoad } from 'src/util/download'
import { getMonthsInRange } from 'src/util/date.js'
import CategoryCascadeSales from 'src/components/CategoryCascadeSales'
import { getCompareShop } from '../../list/compare/compare'
import router from 'src/router/index.js'
export default {
  name: 'Index',
  components: {
    ConditionFrame,
    ResultFrame,
    Chart,
    NButton,
    DateRange,
    CategoryCascadeSales
  },
  setup() {
    const route = useRoute()
    const state = reactive({
      dateStart: '',
      dateEnd: '',
      result: {},
      searchCategory: '',
      loading: false,
      chartKey: 0,
      cid_path: '',
      categoryRef: null,
      conditionFinish: false,
      platform_shop_codes: []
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
      state.loading = true

      const params = {
        market: route.query?.Cpage || 'rakuten',
        platform_shop_codes: state.platform_shop_codes,
        date_start: state.dateStart,
        date_end: state.dateEnd,
        cid_path: state.cid_path
      }

      getShopScaleSales(params)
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

    onMounted(() => { setTimeout(() => { getData() }, 2000) })

    // function initData(category) {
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
      NDownLoad(params, SHOP_URL.GETSHOPSCALESALES, type)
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

    function jumpToStrategy(cid) {
      const params = {
        Cpage: route.query?.Cpage || 'rakuten',
        date_start: state.dateStart,
        date_end: state.dateEnd,
        cid_path: cid
      }
      router.push({ name: 'strategyCompare', query: { ...params } })
    }

    function searchNext(cid) {
      const params = {
        Cpage: route.query?.Cpage || 'rakuten',
        date_start: state.dateStart,
        date_end: state.dateEnd,
        cid_path: cid
      }
      router.push({ name: 'categoryCompare', query: { ...params } })
    }

    return {
      ...toRefs(state),
      getData,
      handleDownload,
      getCategory,
      jumpToStrategy,
      searchNext
      // initData
    }
  }
}
</script>
<style lang="scss" scoped></style>
