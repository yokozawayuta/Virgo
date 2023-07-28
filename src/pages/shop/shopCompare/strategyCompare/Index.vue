<template>
  <div class="main-box">
    <ConditionFrame icon="fas fa-sliders-h">
      <el-form
        label-width="120px"
        label-position="left"
        class="shop-form"
        :model="ruleForm"
        :rules="rules"
        ref="formRef"
      >
        <el-form-item :label="$t('$shop_compareShop_13')" prop="date">
          <DateRange
            v-model:startMonth="dateStart"
            v-model:endMonth="dateEnd"
            :monthArr="monthOption"
            :needError="false"
          />
        </el-form-item>
        <el-form-item label="ジャンル">
          <CategoryCascadeSales
            :cidPath="cid_path"
            @callback="getCategory"
            :platform_shop_codes="platform_shop_codes"
            ref="categoryRef"
          ></CategoryCascadeSales>
        </el-form-item>
        <div class="b-flex">
          <NButton colorType="blue" @click="submitForm">
            {{ $t('$shop_compareShop_15') }}
          </NButton>
        </div>
      </el-form>
    </ConditionFrame>
    <ResultFrame>
      <div v-loading="loading">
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
import { reactive, toRefs, ref } from 'vue'
import { useRoute } from 'vue-router'

import { debounce } from 'lodash'

import { getStrategyCompare, SHOP_URL } from 'src/api/shop.js'
import { $t } from 'src/boot/i18n.js'
import { getMonthsInRange } from 'src/util/date.js'
import { dateIsSameOrBefore } from 'src/util/diff.js'
import { NDownLoad } from 'src/util/download'

import ConditionFrame from 'src/components/ConditionFrame'
import DateRange from 'src/components/DateRange'
import NButton from 'src/components/NButton'
import ResultFrame from 'src/components/ResultFrame'
import CategoryCascadeSales from 'src/components/categorySales'

import { getShopMonth } from '../../commonJs/date.js'
import { getCompareShop } from '../../list/compare/compare'
import MonthTable from '../shopTrend/MonthTable'
import ChartTable from './ChartTable'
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
  setup(props, { emit }) {
    const route = useRoute()
    const state = reactive({
      dateStart: '',
      dateEnd: '',
      result: null,
      categoryTitle: '',
      categoryTitleTmp: '',
      loading: false,
      chartKey: 0,
      cid_path: '',
      platform_shop_codes: [],
      searchedCid: '',
      categoryRef: null,
      ruleForm: {
        dateStart: '',
        dateEnd: ''
      },
      formRef: null
    })
    const validatePass = (rule, value, callback) => {
      if (!state.dateStart || !state.dateEnd) {
        callback(new Error($t('$compare_info7')))
      } else {
        const flag1 = dateIsSameOrBefore(state.dateStart, state.dateEnd)
        if (!flag1) {
          callback(new Error($t('$compare_info7')))
          return
        }
        callback()
      }
    }
    const rules = reactive({
      date: [
        {
          validator: validatePass,
          trigger: 'blur'
        }
      ]
    })
    const submitForm = debounce(async () => {
      if (state.formRef) {
        try {
          await state.formRef.validate()
          fakeSearch()
        } catch (error) {}
      }
    }, 1000)
    const categoryRef = ref(null)

    const result = getCompareShop(
      (route.query?.Cpage || 'rakuten') + 'NewShopIds'
    )
    result.forEach((item) => {
      state.platform_shop_codes.push(item.platform_shop_code)
    })

    function getCategory(category, title, isInit) {
      state.cid_path = category
      state.categoryTitleTmp = title
      if (isInit) {
        fakeSearch()
      }
    }
    function getData() {
      state.searchedCid = state.cid_path
      state.categoryTitle = state.categoryTitleTmp.replace(/\((.+)\)/, '')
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
        .catch(() => {})
        .finally(() => {
          state.loading = false
        })
    }

    function fakeSearch() {
      changeBreadcrumb()
      getData()
    }
    function changeBreadcrumb() {
      emit('changeBreadcrumb', categoryRef.value.selectCategory)
    }

    async function resetBreadcrumb(item) {
      await categoryRef.value.changeCategoeyByLevel(item.cid, item.level)
      fakeSearch()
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

    function handleDownload(type) {
      const params = {
        market: route.query?.Cpage || 'rakuten',
        platform_shop_codes: state.platform_shop_codes,
        date_start: state.dateStart,
        date_end: state.dateEnd,
        cid_path: state.cid_path,
        dl_type: type
      }
      NDownLoad(params, SHOP_URL.STRATEGYCOMPARE, type)
    }

    function geneMonthOption() {
      // const now = new Date()
      // const last14Month = new Date()
      // last14Month.setMonth(last14Month.getMonth() - 13)
      // state.monthOption = getMonthsInRange(last14Month, now)
      const monthRange = getCompareShop('shop-dateRange').monthRange
      state.monthOption = getMonthsInRange(monthRange.start, monthRange.end)
      if (!state.dateStart) {
        state.dateStart = state.monthOption[0]
      }
      if (!state.dateEnd) {
        state.dateEnd = getShopMonth(route.query?.Cpage || 'rakuten')
      }
    }
    geneMonthOption()

    function getCid() {
      return state.cid_path
    }
    return {
      ...toRefs(state),
      getData,
      handleDownload,
      getCategory,
      fakeSearch,
      categoryRef,
      resetBreadcrumb,
      getCid,
      rules,
      submitForm
      // initData
    }
  }
}
</script>
<style lang="scss" scoped></style>
