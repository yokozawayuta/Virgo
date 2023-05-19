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
          <CategoryCascade :cidPath="cid_path" @callback="getCategory" ref="categoryRef"></CategoryCascade>
        </el-form-item>
        <div class="b-flex"><NButton colorType="blue" @click="getData">検索</NButton></div>
      </el-form>
    </ConditionFrame>
    <ResultFrame>
      <div v-loading="loading">
        <Chart :data="result" :searchCategory="searchCategory"></Chart>
      </div>
    </ResultFrame>
  </div>
</template>
<script>
import ConditionFrame from 'src/components/ConditionFrame'
import ResultFrame from 'src/components/ResultFrame'
import { useRoute } from 'vue-router'
import { reactive, toRefs, onMounted } from 'vue'
import { SHOP_URL } from 'src/api/shop.js'
import DateRange from 'src/components/DateRange'
import Chart from './Chart'
import NButton from 'src/components/NButton'
import { NDownLoad } from 'src/util/download'
import { getMonthsInRange } from 'src/util/date.js'
import CategoryCascade from 'src/components/CategoryCascade'
export default {
  name: 'Index',
  components: {
    ConditionFrame,
    ResultFrame,
    Chart,
    NButton,
    DateRange,
    CategoryCascade
  },
  setup() {
    const route = useRoute()
    const state = reactive({
      dateStart: '',
      dateEnd: '',
      result: null,
      searchCategory: '',
      loading: false,
      chartKey: 0,
      cid_path: route.query?.cid_path,
      categoryRef: null
    })

    function getCategory(category) {
      state.cid_path = category
    }
    function getData() {
      state.loading = true
      state.result = state.categoryRef.lastData
      state.searchCategory = state.categoryRef.searchCategory
      state.loading = false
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
