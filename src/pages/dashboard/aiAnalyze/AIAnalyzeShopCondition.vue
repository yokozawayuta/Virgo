<template>
  <div class="report-condition">
    <el-form
      class="shop-form"
      label-position="left"
      label-width="120px"
      :model="ruleForm"
      :rules="rules"
      ref="formRef"
    >
      <el-form-item :label="$t('$dashboard_report_type')">
        <span class="condition-title2">AIショップ分析レポート</span>
      </el-form-item>
      <el-form-item :label="$t('$dashboard_report_title')" prop="report_title">
        <el-input
          v-model="condition.report_title"
          class="condition-input"
          maxlength="50"
        ></el-input>
      </el-form-item>
      <el-form-item :label="$t('$market')" prop="market">
        <el-select
          v-model="condition.market"
          class="condition-select"
          @change="mallUpdated"
        >
          <el-option label="Rakuten" value="rakuten"></el-option>
          <el-option label="Yahoo" value="yahoo"></el-option>
        </el-select>
      </el-form-item>
      <el-form-item :label="$t('$dashboard_shopCategory_10')"></el-form-item>
      <el-form-item label="" label-width="0" class="b-left-120" prop="cid_path">
        <Category
          :cidPath="condition.cid_path"
          :market="market()"
          @callback="getCategory"
        ></Category>
      </el-form-item>
      <el-form-item label="ショップ" prop="platform_shop_code">
        <el-select v-model="condition.platform_shop_code">
          <span v-if="condition.market === 'rakuten'">
            <el-option
              v-for="shop of rakutenShops"
              :key="shop.platform_shop_code"
              :label="shop.shop_title"
              :value="shop.platform_shop_code"
            >
              {{ shop.shop_title }}
            </el-option>
          </span>
          <span v-else>
            <el-option
              v-for="shop of yahooShops"
              :key="shop.platform_shop_code"
              :label="shop.shop_title"
              :value="shop.platform_shop_code"
            >
              {{ shop.shop_title }}
            </el-option>
          </span>
        </el-select>
      </el-form-item>
      <el-form-item :label="$t('$dashboard_shopCategory_6')">
        <el-select v-model="condition.date_range" class="condition-select">
          <el-option
            v-for="dateRange in dateRangeOptionsList"
            :label="dateRange.dateRangeTitle"
            :value="dateRange.value"
            :key="dateRange.value"
          ></el-option>
        </el-select>
      </el-form-item>
      <el-form-item :label="$t('$dashboard_month')">
        <el-select v-model="condition.target_date" class="condition-select">
          <el-option
            v-for="item in monthOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          ></el-option>
        </el-select>
      </el-form-item>
      <el-form-item :label="$t('$dashboard_month_compure')">
        <el-radio-group v-model="condition.compare_type" class="ml-4">
          <el-radio label="yoy" size="large" class="condition-title">
            {{ $t('$dashboard_yoy') }}
          </el-radio>
          <el-radio label="mom" size="large" class="condition-title">
            {{ $t('$dashboard_mom') }}
          </el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item :label="$t('$dashboard_last_sales')">
        <el-input
          v-model="salesRiseStart"
          onkeyup="value=value.match(/^-?[0-9]\d*$/)||value.match(/-?/)"
          @change="changeCondition('start')"
          class="condition-input condition-input1"
          maxlength="50"
        ></el-input>
        <span class="b-m-30">〜</span>
        <el-input
          v-model="salesRiseEnd"
          onkeyup="value=value.match(/^-?[0-9]\d*$/)||value.match(/-?/)"
          @change="changeCondition('end')"
          class="condition-input condition-input1"
          maxlength="50"
        ></el-input>
      </el-form-item>
      <el-alert
        type="info"
        show-icon
        :closable="false"
        style="margin-top: 40px"
      >
        <p>{{ $t('$dashboard_ai_explain') }}</p>
      </el-alert>
    </el-form>
  </div>
</template>

<script setup>
import { defineProps, defineExpose, onMounted, reactive, ref } from 'vue'
import { useRoute } from 'vue-router'

import { getNoticeShopList } from 'src/api/dashboard.js'
import { getDateRange as getDateRangeApi } from 'src/api/stat.js'
import { $t } from 'src/boot/i18n'
import { getMonthsInRange } from 'src/util/date.js'

import Category from '../compentent/category.vue'

const route = useRoute()

const market = () => {
  const marketParam = ref(route.query.Cpage || 'rakuten')
  return condition.market ? condition.market : marketParam.value
}

const props = defineProps({
  defaultCondition: {}
})

const mallUpdated = () => {
  console.log(condition.market)
  if (condition.market === 'rakuten') {
    if (rakutenShops.value.length > 0) {
      condition.platform_shop_code = rakutenShops.value[0].platform_shop_code
    } else {
      condition.platform_shop_code = ''
    }
  } else if (condition.market === 'yahoo') {
    if (yahooShops.value.length > 0) {
      condition.platform_shop_code = yahooShops.value[0].platform_shop_code
    } else {
      condition.platform_shop_code = ''
    }
  }
}

const condition = reactive({
  market: 'rakuten',
  date_range: 'last13m',
  compare_type: 'yoy',
  report_title: 'AIショップレポート',
  cid_path: '',
  sales_rise_start: 0,
  ...props.defaultCondition
})

const dateRangeOptionsList = [
  {
    dateRangeTitle: $t('$dashboard_shopCategory_11'),
    value: 'last3m'
  },
  {
    dateRangeTitle: $t('$dashboard_shopCategory_12'),
    value: 'last6m'
  },
  {
    dateRangeTitle: $t('$dashboard_shopCategory_13'),
    value: 'last13m'
  }
]

function initCondition() {
  if (
    props.defaultCondition.cid_path &&
    condition.cid_path !== props.defaultCondition.cid_path
  ) {
    condition.cid_path = ''
  }

  if (props.defaultCondition.sales_rise_start) {
    salesRiseStart.value = Math.round(condition.sales_rise_start / 1000)
  }

  if (props.defaultCondition.sales_rise_end) {
    salesRiseEnd.value = Math.round(condition.sales_rise_end / 1000)
  }
}

const rakutenShops = ref([])
const yahooShops = ref([])

function getCategory(cid) {
  condition.cid_path = cid
}

const formRef = ref(null)

const ruleForm = reactive({
  report_title: '',
  market: '',
  platform_shop_code: ''
})

const validatePass = (type) => {
  const validate = (rule, value, callback) => {
    if (type === 'report_title' && !condition.report_title) {
      callback(new Error($t('$dashboard_warning')))
    }
    if (type === 'market' && !condition.market) {
      callback(new Error($t('$warning_market')))
    }
    if (type === 'platform_shop_code' && !condition.platform_shop_code) {
      callback(new Error($t('$warning_market')))
    }
    callback()
  }
  return validate
}

const rules = reactive({
  report_title: [
    {
      validator: validatePass('report_title'),
      trigger: 'blur'
    }
  ],
  market: [
    {
      validator: validatePass('market'),
      trigger: 'blur'
    }
  ],
  platform_shop_code: [
    {
      validator: validatePass('platform_shop_code'),
      trigger: 'blur'
    }
  ]
})

const getShops = async () => {
  const { data } = await getNoticeShopList()
  rakutenShops.value = data.data.rakuten
  yahooShops.value = data.data.yahoo
  if (props.defaultCondition.platform_shop_code) {
    condition.platform_shop_code = props.defaultCondition.platform_shop_code
  } else {
    if (condition.market === 'rakuten' && rakutenShops.value.length > 0) {
      condition.platform_shop_code = rakutenShops.value[0].platform_shop_code
    } else if (condition.market === 'yahoo' && yahooShops.value.length > 0) {
      condition.platform_shop_code = yahooShops.value[0].platform_shop_code
    }
  }
}

const monthOptions = ref([])

const getDateRange = async () => {
  const { data } = await getDateRangeApi({ market: market() })
  const startMonth = new Date(data.data.startMonth)
  const endMonth = new Date(data.data.endMonth)
  monthOptions.value = [{ label: $t('$dashboard_pre_month'), value: '0000-00' }]
  const arr = getMonthsInRange(startMonth, endMonth)
  arr.forEach((item) => {
    monthOptions.value.push({ label: item, value: item })
  })

  if (!props.defaultCondition?.target_date) {
    condition.target_date = '0000-00'
  }
}

const salesRiseStart = ref(0)
const salesRiseEnd = ref(null)
const changeCondition = (type) => {
  if (type === 'start') {
    if (salesRiseStart.value === 0) {
      condition.sales_rise_start = 0
    } else if (salesRiseStart.value * 1 > 0) {
      condition.sales_rise_start = salesRiseStart.value * 1000 - 500
    } else {
      condition.sales_rise_start = ''
    }
  } else {
    if (salesRiseEnd.value === 0) {
      condition.sales_rise_end = 499
    } else if (salesRiseEnd.value * 1 > 0) {
      condition.sales_rise_end = salesRiseEnd.value * 1000 + 499
    } else {
      condition.sales_rise_end = ''
    }
  }
  console.log(condition)
}

onMounted(() => {
  initCondition()
  getShops()
  getDateRange()
})

defineExpose({
  condition
})
</script>
