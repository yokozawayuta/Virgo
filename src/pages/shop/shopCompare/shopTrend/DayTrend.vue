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
        <el-form-item :label="$t('$shop_compareShop_20')" prop="date">
          <NDatePicker v-model="dateStart"></NDatePicker>
          &nbsp;〜&nbsp;
          <NDatePicker v-model="dateEnd"></NDatePicker>
        </el-form-item>
        <div class="b-flex">
          <NButton colorType="blue" @click.stop="submitForm">
            {{ $t('$shop_compareShop_15') }}
          </NButton>
        </div>
      </el-form>
    </ConditionFrame>
    <div class="date-tootip">{{ $t('$compare_info5') }}</div>
    <ResultFrame>
      <div v-loading="loading">
        <Chart
          :data="result"
          type="day"
          :key="'day' + chartKey"
          @download="handleDownload"
        ></Chart>
      </div>
    </ResultFrame>
  </div>
</template>
<script>
import { reactive, toRefs, onMounted } from 'vue'
import { useRoute } from 'vue-router'

import { debounce } from 'lodash'

import { getShopTrendSales, SHOP_URL } from 'src/api/shop.js'
import { $t } from 'src/boot/i18n'
import { dateIsSameOrBefore, dayRangInMonth } from 'src/util/diff.js'
import { NDownLoad } from 'src/util/download'

import ConditionFrame from 'src/components/ConditionFrame'
import NButton from 'src/components/NButton'
import ResultFrame from 'src/components/ResultFrame'
import NDatePicker from 'src/components/form/NDatePicker'

import { disabledDate, initDate } from '../../commonJs/date.js'
import { getCompareShop } from '../../list/compare/compare'
import Chart from './Chart'

export default {
  name: 'Index',
  components: {
    ConditionFrame,
    ResultFrame,
    NDatePicker,
    Chart,
    NButton
  },
  setup() {
    const route = useRoute()
    const state = reactive({
      ...initDate(route.query?.Cpage || 'rakuten'),
      result: null,
      loading: false,
      chartKey: 0,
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
        const flag2 = dayRangInMonth(state.dateStart, state.dateEnd, 2)
        if (!flag2) {
          callback(new Error($t('$compare_info5')))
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
        date_type: 'day',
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
        date_type: 'day',
        request_page: 'compare',
        dl_type: type
      }
      NDownLoad(params, SHOP_URL.GETSHOPTRENDSALES, type)
    }

    return {
      ...toRefs(state),
      getData,
      handleDownload,
      disabledDate,
      rules,
      submitForm
    }
  }
}
</script>
<style lang="scss" scoped>
.date-tootip {
  margin-left: 10px;
}
</style>
