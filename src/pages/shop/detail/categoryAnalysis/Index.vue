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
        <el-form-item label="ジャンル階層">
          <el-radio-group v-model="level">
            <el-radio
              v-for="item in levelOptions"
              :key="item.value"
              :label="item.value"
              >{{ item.label }}</el-radio
            >
          </el-radio-group>
        </el-form-item>
        <div class="b-flex"><NButton colorType="blue" @click="clickSearch">検索</NButton></div>
      </el-form>
    </ConditionFrame>
    <ResultFrame>
      <Pie :data="data" @search="chartSearch" v-if="searchLevel <=3" @download="handleDownload"></Pie>
      <CategoryTable :data="data" :searchLevel="searchLevel" v-else @download="handleDownload"></CategoryTable>
    </ResultFrame>
  </div>
</template>
<script>
import { reactive, toRefs, onMounted } from 'vue'
import { getCategorySales, SHOP_URL } from 'src/api/shop'
import NButton from 'src/components/NButton'
import Pie from './Pie'
import DateRange from 'src/components/DateRange'
import { getMonthsInRange } from 'src/util/date.js'
import ConditionFrame from 'src/components/ConditionFrame'
import ResultFrame from 'src/components/ResultFrame'
import { useRoute } from 'vue-router'
import CategoryTable from './CategoryTable'
import { NDownLoad } from 'src/util/download'
import { getCompareShop } from '../../list/compare/compare'
export default {
  name: 'Index',
  components: {
    Pie,
    NButton,
    DateRange,
    ConditionFrame,
    ResultFrame,
    CategoryTable
  },
  setup() {
    const route = useRoute()
    const state = reactive({
      data: {},
      levelOptions: [
        {
          value: 1,
          label: '第一階層'
        },
        {
          value: 2,
          label: '第二階層'
        },
        {
          value: 3,
          label: '第三階層'
        },
        {
          value: 4,
          label: '第四階層'
        },
        {
          value: 5,
          label: '第五階層'
        },
        {
          value: 'leaf',
          label: '全階層'
        }
      ],
      dateStart: '',
      dateEnd: '',
      level: 1,
      market: route.query?.Cpage || 'rakuten',
      searchLevel: 1,
      cidPath: ''

    })

    function search(params) {
      state.searchLevel = params.cid_level
      getCategorySales(params).then((res) => {
        if (res.data.code === 20000) {
          state.data = res.data.data
        }
      })
    }

    function clickSearch() {
      state.cidPath = ''
      const params = {
        market: state.market,
        platform_shop_code: decodeURIComponent(route.query?.platform_shop_code),
        date_start: state.dateStart,
        date_end: state.dateEnd,
        cid_level: state.level
      }
      search(params)
    }

    function chartSearch(cidPath) {
      state.level = state.level + 1
      if (state.level === 6) {
        state.level = 'leaf'
      }
      state.cidPath = cidPath
      const params = {
        market: state.market,
        platform_shop_code: decodeURIComponent(route.query?.platform_shop_code),
        date_start: state.dateStart,
        date_end: state.dateEnd,
        cid_level: state.level,
        cid_path: cidPath
      }
      search(params)
    }

    onMounted(() => {
      clickSearch()
    })

    function geneMonthOption() {
      // const now = new Date()
      // const last14Month = new Date()
      // last14Month.setMonth(last14Month.getMonth() - 13)
      // state.monthOption = getMonthsInRange(last14Month, now)
      const monthRange = getCompareShop('shop-dateRange').monthRange
      state.monthOption = getMonthsInRange(monthRange.start, monthRange.end)
      state.dateStart = state.monthOption[state.monthOption.length - 2]
      state.dateEnd = state.monthOption[state.monthOption.length - 2]
    }
    geneMonthOption()

    function handleDownload(type) {
      const params = {
        market: state.market,
        platform_shop_code: decodeURIComponent(route.query?.platform_shop_code),
        date_start: state.dateStart,
        date_end: state.dateEnd,
        cid_level: state.level,
        cid_path: state.cidPath,
        dl_type: type
      }
      NDownLoad(params, SHOP_URL.CATEGORYSALES, type)
    }

    return {
      ...toRefs(state),
      clickSearch,
      chartSearch,
      handleDownload
    }
  }
}
</script>

<style scoped lang="scss">
  :deep(.el-radio ){
    margin-right:2px
  }
</style>
