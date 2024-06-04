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
        <el-row>
          <el-col :span="12">
            <el-form-item :label="$t('$shop_compareShop_13')" prop="date">
              <DateRange
                v-model:startMonth="dateStart"
                v-model:endMonth="dateEnd"
                :monthArr="monthOption"
                :needError="false"
              />
            </el-form-item>

            <el-form-item :label="$t('$shop_compareShop_14')">
              <CategorySales
                ref="categoryRef"
                :cidPath="cid_path"
                @callback="getCategory"
                :platform_shop_codes="platform_shop_codes"
              ></CategorySales>
            </el-form-item>
          </el-col>

          <el-col :span="12">
            <el-form-item :label="$t('$stat_show_unit')" prop="date">
              <div style="width: 200px">
                <NStatSelect
                  title=""
                  size="2"
                  v-model="show_type"
                  :dataList="showTypeList"
                  Id="showListId"
                ></NStatSelect>
              </div>
            </el-form-item>
          </el-col>
        </el-row>

        <div class="b-flex">
          <NButton colorType="blue" @click="submitForm">
            {{ $t('$shop_compareShop_15') }}
          </NButton>
        </div>
      </el-form>
    </ConditionFrame>
    <ResultFrame>
      <div v-loading2="loading">
        <Chart
          :data="result"
          :searchCategory="searchCategory"
          :dataShowType="dataShowType"
          @jumpToStrategy="jumpToStrategy"
          @next="searchNext"
          :key="chartKey"
          @download="handleDownload"
        ></Chart>
      </div>
    </ResultFrame>
  </div>
</template>
<script>
import { reactive, toRefs, ref } from 'vue'
import { useRoute } from 'vue-router'

import { debounce } from 'lodash'

import { dlGetShopScaleSales, getShopScaleSales } from 'src/api/shop/shop.js'
import { $t } from 'src/boot/i18n.js'
import router from 'src/router/index.js'
import { getMonthsInRange } from 'src/util/date.js'
import { dateIsSameOrBefore } from 'src/util/diff.js'

import ConditionFrame from 'src/components/ConditionFrame'
import DateRange from 'src/components/DateRange'
import NButton from 'src/components/NButton'
import NStatSelect from 'src/components/NStatSelect'
import ResultFrame from 'src/components/ResultFrame'
import CategorySales from 'src/components/categorySales'

import { getShopMonth } from '../../commonJs/date.js'
import { getLocal } from '../../list/compare/compare'
import Chart from './Chart'

export default {
  name: 'Index',
  components: {
    ConditionFrame,
    ResultFrame,
    Chart,
    NButton,
    DateRange,
    NStatSelect,
    CategorySales
  },
  setup(props, { emit }) {
    const route = useRoute()
    const state = reactive({
      dateStart: '',
      dateEnd: '',
      result: null,
      searchCategory: '',
      searchCategoryTmp: '',
      loading: false,
      chartKey: 0,
      cid_path: '',
      categoryRef: null,
      platform_shop_codes: [],
      ruleForm: {
        dateStart: '',
        dateEnd: ''
      },
      formRef: null,
      show_type: 'sales',
      dataShowType: 'sales',
      showTypeList: [
        {
          value: 'sales',
          label: $t('$trend_index10')
        },

        {
          value: 's_item_count',
          label: $t('$sku'),
          tooltip: $t('$sku_tooltip')
        }
      ]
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
    const result =
      getLocal((route.query?.Cpage || 'rakuten') + 'NewShopIds') || []
    result.forEach((item) => {
      state.platform_shop_codes.push(item.platform_shop_code)
    })

    function getCategory(category, title, isInit) {
      state.cid_path = category
      state.searchCategoryTmp = title
      if (isInit) {
        fakeSearch()
      }
    }
    function getData() {
      state.loading = true

      const params = {
        market: route.query?.Cpage || 'rakuten',
        platform_shop_codes: state.platform_shop_codes,
        date_start: state.dateStart,
        date_end: state.dateEnd,
        cid_path: state.cid_path,
        show_type: state.show_type,
        ignore_self: 0
      }

      getShopScaleSales(params)
        .then((res) => {
          if (res.data.code === 20000) {
            state.chartKey++
            state.dataShowType = state.show_type
            state.result = res.data.data
            state.searchCategory = state.searchCategoryTmp.replace(
              /\((.+)\)/,
              ''
            )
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
      await categoryRef.value.changeCategoryByLevel(item.cid, item.level)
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
        show_type: state.show_type,
        dl_type: type
      }
      dlGetShopScaleSales(params, type)
    }

    function geneMonthOption() {
      // const now = new Date()
      // const last14Month = new Date()
      // last14Month.setMonth(last14Month.getMonth() - 13)
      // state.monthOption = getMonthsInRange(last14Month, now)
      const monthRange = getLocal(
        (route.query?.Cpage || 'rakuten') + 'shop-dateRange'
      ).monthRange
      state.monthOption = getMonthsInRange(monthRange.start, monthRange.end)
      if (!state.dateStart) {
        state.dateStart = state.monthOption[0]
      }
      if (!state.dateEnd) {
        state.dateEnd = getShopMonth(route.query?.Cpage || 'rakuten')
      }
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

    const searchNext = debounce(async function (cid) {
      await categoryRef.value.changeCategoryByLevel(
        cid,
        (cid + '').split('@').length - 2
      )
      fakeSearch()
    }, 1000)
    function getCid() {
      return state.cid_path
    }
    return {
      ...toRefs(state),
      getData,
      handleDownload,
      getCategory,
      jumpToStrategy,
      searchNext,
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
