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
        <span class="condition-title1">{{ $t('$productAnalysisReport') }}</span>
      </el-form-item>

      <el-form-item :label="$t('$dashboard_report_title')" prop="report_title">
        <el-input
          v-model="condition.report_title"
          class="condition-input"
          maxlength="50"
        ></el-input>
      </el-form-item>
      <el-form-item :label="$t('$market')" prop="market">
        <el-select v-model="condition.market" class="condition-select">
          <el-option label="Rakuten" value="rakuten"></el-option>
          <el-option label="Yahoo" value="yahoo"></el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="" label-width="0" class="b-left-120" prop="cid_path">
        <Category
          :cidPath="condition.cid_path"
          :market="market()"
          @callback="getCategory"
        ></Category>
      </el-form-item>
      <el-form-item prop="sales">
        <template #label>
          <span class="condition-title">
            <span class="height-label">
              {{ $t('$dashboard_newItem_12') + $t('$dashboard_newItem_13') }}
              <span class="question-mark"></span>
              <Tooltip
                :msg="$t('$dashboard_newItem_14')"
                class="condition-tooltip"
              ></Tooltip>
            </span>
          </span>
        </template>
        <el-input
          v-model.number="last7SalesStart"
          :max="2 ** 31"
          @input="formatterNum('last_7_sales_start')"
          class="condition-input condition-input2"
        ></el-input>
        〜
        <el-input
          v-model.number="last7SalesEnd"
          :max="2 ** 31"
          @input="formatterNum('last_7_sales_end')"
          class="condition-input condition-input2"
        ></el-input>
      </el-form-item>
      <el-form-item :label="$t('$dashboard_report_type')" prop="salesNum">
        <template #label>
          <span class="condition-title">
            <span class="b-flex-start">
              {{ $t('$dashboard_newItem_15') }}
              <Tooltip
                :msg="$t('$dashboard_newItem_16')"
                class="condition-tooltip"
              ></Tooltip>
            </span>
          </span>
        </template>
        <el-input
          v-model.number="condition.price_start"
          :max="2 ** 31"
          @input="formatterNum('price_start')"
          class="condition-input condition-input2"
        ></el-input>
        〜
        <el-input
          v-model.number="condition.price_end"
          :max="2 ** 31"
          @input="formatterNum('price_end')"
          class="condition-input condition-input2"
        ></el-input>
      </el-form-item>
      <el-form-item prop="rate">
        <template #label>
          <span class="condition-title b-flex-start">
            <span>{{ $t('$dashboard_newItem_10') }}</span>
            <Tooltip
              :msg="$t('$dashboard_newItem_11')"
              class="condition-tooltip"
            ></Tooltip>
          </span>
        </template>
        <el-input
          v-model.number="condition.rate"
          :max="2 ** 31"
          @input="formatterNum('rate')"
          class="condition-input condition-input2"
        ></el-input>
        %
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
import { defineProps, defineExpose, reactive, ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'

import Category from '../compentent/category.vue'

import { $t } from '@/boot/i18n'
import { Tooltip } from '@/components/index.js'
import { endIsBiggerThanStart, maxNumber } from '@/util'

const props = defineProps({
  defaultCondition: {}
})

const condition = reactive({
  report_title: $t('$productAnalysisReport'),
  market: 'rakuten',
  cid_path: '',
  last_7_sales_start: 0,
  price_start: 0,
  rate: 101,
  ...props.defaultCondition
})

const last7SalesStart = ref(0)
const last7SalesEnd = ref(null)

const route = useRoute()
const market = () => {
  const marketParam = ref(route.query.Cpage || 'rakuten')
  return condition.market ? condition.market : marketParam.value
}

function initCondition() {
  if (
    props.defaultCondition.cid_path &&
    condition.cid_path !== props.defaultCondition.cid_path
  ) {
    condition.cid_path = ''
  }
  if (props.defaultCondition.last_7_sales_start) {
    last7SalesStart.value = Math.round(condition.last_7_sales_start / 1000)
  }

  if (props.defaultCondition.last_7_sales_end) {
    last7SalesEnd.value = Math.round(condition.last_7_sales_end / 1000)
  }
}

const formRef = ref(null)

const ruleForm = reactive({
  report_title: '',
  market: '',
  rate: '',
  last_7_sales_start: '',
  last_7_sales_end: '',
  price_start: '',
  price_end: ''
})

const validatePass = (type) => {
  const validate = (rule, value, callback) => {
    if (type === 'report_title' && !condition.report_title) {
      callback(new Error($t('$dashboard_warning')))
    }
    if (type === 'market' && !condition.market) {
      callback(new Error($t('$warning_market')))
    }
    if (type === 'rate') {
      if (!condition.rate) {
        callback(new Error($t('$enterSalesMultiplier')))
      } else if (condition.rate <= 100) {
        callback(new Error($t('$valueAbove101')))
      }
    }
    if (type === 'sales') {
      if (
        !maxNumber(condition.last_7_sales_start) ||
        !maxNumber(condition.last_7_sales_end)
      ) {
        callback(new Error($t('$warning_max')))
      }
      if (
        !endIsBiggerThanStart(
          condition.last_7_sales_start,
          condition.last_7_sales_end
        )
      ) {
        callback(new Error($t('$dashboard_warning1')))
      }
    }
    if (type === 'salesNum') {
      if (
        !maxNumber(condition.price_start) ||
        !maxNumber(condition.price_end)
      ) {
        callback(new Error($t('$warning_max')))
      }
      if (!endIsBiggerThanStart(condition.price_start, condition.price_end)) {
        callback(new Error($t('$dashboard_warning1')))
      }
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
  rate: [
    {
      validator: validatePass('rate'),
      trigger: 'blur'
    }
  ],
  sales: [
    {
      validator: validatePass('sales'),
      trigger: 'blur'
    }
  ],
  salesNum: [
    {
      validator: validatePass('salesNum'),
      trigger: 'blur'
    }
  ]
})

function getCategory(cid) {
  condition.cid_path = cid
}

function formatterNum(key) {
  condition[key] = (condition[key] + '').replace(/\D/g, '')
  if (key === 'last_7_sales_end') {
    if (last7SalesEnd.value === 0) {
      condition.last_7_sales_end = 0
    } else if (last7SalesEnd.value * 1 > 0) {
      condition.last_7_sales_end = last7SalesEnd.value * 1000
    } else {
      condition.last_7_sales_end = ''
    }
  } else if (key === 'last_7_sales_start') {
    if (last7SalesStart.value === 0) {
      condition.last_7_sales_start = 0
    } else if (last7SalesStart.value * 1 > 0) {
      condition.last_7_sales_start = last7SalesStart.value * 1000
    } else {
      condition.last_7_sales_start = ''
    }
  }
}

onMounted(() => {
  initCondition()
  if (condition.report_title === '') {
    condition.report_title = $t('$productAnalysisReport')
  }
})

defineExpose({
  condition,
  formRef
})
</script>
