<template>
  <div class="main-box">
    <ConditionFrame icon="fas fa-sliders-h">
      <el-form
        label-width="120px"
        label-position="left"
        :model="ruleForm"
        :rules="rules"
        ref="formRef"
      >
        <el-form-item
          :label="$t('$shop_compareShop_25')"
          class="shop-form"
          prop="date"
        >
          <DateRange
            v-model:startMonth="dateStart"
            v-model:endMonth="dateEnd"
            :monthArr="monthOption"
            :needError="false"
          />
        </el-form-item>
        <div class="b-flex">
          <NButton colorType="blue" @click.stop="submitForm">
            {{ $t('$shop_compareShop_15') }}
          </NButton>
        </div>
      </el-form>
    </ConditionFrame>
    <ResultFrame>
      <div v-loading="loading">
        <div class="q-mb-md">
          <Chart
            :data="result"
            type="month"
            :key="'month' + chartKey"
            @download="handleDownload"
          ></Chart>
        </div>
        <MonthTable :data="result" @download="handleDownload"></MonthTable>
      </div>
    </ResultFrame>
  </div>
</template>
<script>
import { reactive, toRefs, onMounted } from 'vue'
import { useRoute } from 'vue-router'

import { debounce } from 'lodash'

import { getShopTrendSales, SHOP_URL } from 'src/api/shop.js'
import { $t } from 'src/boot/i18n.js'
import { getMonthsInRange } from 'src/util/date.js'
import { dateIsSameOrBefore } from 'src/util/diff.js'
import { NDownLoad } from 'src/util/download'

import ConditionFrame from 'src/components/ConditionFrame'
import DateRange from 'src/components/DateRange'
import NButton from 'src/components/NButton'
import ResultFrame from 'src/components/ResultFrame'

import { getShopMonth } from '../../commonJs/date.js'
import { getCompareShop } from '../../list/compare/compare'
import Chart from './Chart'
import MonthTable from './MonthTable'

export default {
  name: 'Index',
  components: {
    ConditionFrame,
    ResultFrame,
    DateRange,
    Chart,
    NButton,
    MonthTable
  },
  props: {},
  setup() {
    const route = useRoute()
    const state = reactive({
      dateStart: '',
      dateEnd: '',
      result: null,
      loading: false,
      chartKey: 0,
      monthOption: [],
      platform_shop_codes: [],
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
          getData()
        } catch (error) {}
      }
    }, 1000)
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
        date_type: 'month',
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
        date_type: 'month',
        request_page: 'compare',
        dl_type: type
      }
      NDownLoad(params, SHOP_URL.GETSHOPTRENDSALES, type)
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
    return {
      ...toRefs(state),
      getData,
      handleDownload,
      rules,
      submitForm
    }
  }
}
</script>
<style lang="scss" scoped></style>
