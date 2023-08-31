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
        <span class="condition-title">{{ $t('$dashboard_report_2') }}</span>
      </el-form-item>
      <el-form-item :label="$t('$dashboard_report_title')" prop="name">
        <el-input
          v-model="report_title"
          @input="formatter(e)"
          class="condition-input"
          maxlength="50"
        ></el-input>
      </el-form-item>
      <el-form-item :label="$t('$market')" prop="market">
        <el-select
          v-model="market"
          class="condition-select"
          @change="getDateRange(true)"
        >
          <el-option label="Rakuten" value="rakuten"></el-option>
          <el-option label="Yahoo" value="yahoo"></el-option>
        </el-select>
      </el-form-item>
      <el-form-item :label="$t('$dashboard_month')">
        <el-select v-model="target_date" class="condition-select">
          <el-option
            v-for="item in monthOption"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          ></el-option>
        </el-select>
      </el-form-item>
      <el-form-item :label="$t('$dashboard_month_compure')">
        <el-radio-group v-model="compare_type" class="ml-4">
          <el-radio label="yoy" size="large" class="condition-title">
            {{ $t('$dashboard_yoy') }}
          </el-radio>
          <el-radio label="mom" size="large" class="condition-title">
            {{ $t('$dashboard_mom') }}
          </el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item :label="$t('$category')"></el-form-item>
      <el-form-item label="" label-width="0" prop="cid_path">
        <Category
          :cidPath="condition.cid_path"
          :market="market"
          ref="categoryRef"
          @callback="getCategory"
        ></Category>
      </el-form-item>
      <el-form-item :label="$t('$dashboard_last_sales')" prop="sales">
        <el-input
          v-model="price_start"
          onkeyup="value=value.match(/^-?[0-9]\d*$/)||value.match(/-?/)"
          class="condition-input condition-input1"
          maxlength="50"
          @change="changeCondition('start')"
        ></el-input>
        <span class="b-m-30">〜</span>
        <el-input
          v-model="price_end"
          onkeyup="value=value.match(/^-?[0-9]\d*$/)||value.match(/-?/)"
          class="condition-input condition-input1"
          maxlength="50"
          @change="changeCondition('end')"
        ></el-input>
      </el-form-item>
    </el-form>
    <!-- <p class="condition">
      <span class="condition-title">{{ $t('$dashboard_report_type') }}</span>
      <span class="condition-title">{{ $t('$dashboard_report_2') }}</span>
    </p> -->
    <!-- <p class="condition">
      <span class="condition-title">{{ $t('$dashboard_report_title') }}</span>
      <el-input
        v-model="report_title"
        @input="formatter(e)"
        class="condition-input"
        maxlength="50"
      ></el-input>
    </p> -->
    <!-- <p class="condition">
      <span class="condition-title">{{ $t('$market') }}</span>
      <el-select
        v-model="market"
        class="condition-select"
        @change="getDateRange(true)"
      >
        <el-option label="Rakuten" value="rakuten"></el-option>
        <el-option label="Yahoo" value="yahoo"></el-option>
      </el-select>
    </p> -->
    <!-- <p class="condition">
      <span class="condition-title">{{ $t('$dashboard_month') }}</span>
      <el-select v-model="target_date" class="condition-select">
        <el-option
          v-for="item in monthOption"
          :key="item.value"
          :label="item.label"
          :value="item.value"
        ></el-option>
      </el-select>
    </p> -->
    <!-- <p class="condition">
      <span class="condition-title">{{ $t('$dashboard_month_compure') }}</span>
      <el-radio-group v-model="compare_type" class="ml-4">
        <el-radio label="yoy" size="large" class="condition-title">
          {{ $t('$dashboard_yoy') }}
        </el-radio>
        <el-radio label="mom" size="large" class="condition-title">
          {{ $t('$dashboard_mom') }}
        </el-radio>
      </el-radio-group>
    </p> -->
    <!-- <p class="condition">
      <span class="condition-title">{{ $t('$category') }}</span>
    </p> -->
    <!-- <Category
      :cidPath="condition.cid_path"
      :market="market"
      ref="categoryRef"
      @callback="getCategory"
    ></Category> -->
    <!-- <p class="condition">
      <span class="condition-title">{{ $t('$dashboard_last_sales') }}</span>
      <el-input
        v-model="price_start"
        onkeyup="value=value.match(/^-?[0-9]\d*$/)||value.match(/-?/)"
        class="condition-input condition-input1"
        maxlength="50"
        @change="changeCondition('start')"
      ></el-input>
      <span class="b-m-30">〜</span>
      <el-input
        v-model="price_end"
        onkeyup="value=value.match(/^-?[0-9]\d*$/)||value.match(/-?/)"
        class="condition-input condition-input1"
        maxlength="50"
        @change="changeCondition('end')"
      ></el-input>
    </p> -->
  </div>
</template>
<script>
import { reactive, toRefs, toRaw } from 'vue'

import { getDateRange as getDateRangeApi } from 'src/api/stat.js'
import { $t } from 'src/boot/i18n'
import { endIsBiggerThanStart, maxNumber } from 'src/util'
import { getMonthsInRange } from 'src/util/date.js'

import Category from '../compentent/category.vue'
export default {
  components: { Category },
  props: ['defaultCondition'],
  setup(prop, { emit }) {
    const condition = reactive({
      market: 'rakuten',
      target_date: '0000-00',
      cid_path: '',
      sales_rise_start: '',
      sales_rise_end: '',
      compare_type: 'yoy',
      report_title: $t('$report_title2'),
      ...prop.defaultCondition
    })
    const state = reactive({
      monthOption: [],
      categoryRef: null,
      price_start:
        condition.sales_rise_start !== ''
          ? Math.round(condition.sales_rise_start / 1000)
          : '',
      price_end:
        condition.sales_rise_end !== ''
          ? Math.round(condition.sales_rise_end / 1000)
          : '',
      ruleForm: {
        report_title: '',
        sales_rise_start: '',
        sales_rise_end: ''
      },
      formRef: null
    })
    const validatePass = (type) => {
      const validate = (rule, value, callback) => {
        if (type === 'name' && !condition.report_title) {
          callback(new Error($t('$dashboard_warning')))
        }
        if (type === 'market' && !condition.market) {
          callback(new Error($t('$warning_market')))
        }
        if (type === 'cid_path') {
          if (!condition.cid_path) {
            callback(new Error($t('$warning_category')))
          }
        }
        if (type === 'sales') {
          if (
            !endIsBiggerThanStart(
              condition.sales_rise_start,
              condition.sales_rise_end
            )
          ) {
            callback(new Error($t('$dashboard_warning1')))
          }
          if (
            !maxNumber(condition.sales_rise_start) ||
            !maxNumber(condition.sales_rise_end)
          ) {
            callback(new Error($t('$warning_max')))
          }
        }
        callback()
      }
      return validate
    }
    const rules = reactive({
      name: [
        {
          validator: validatePass('name'),
          trigger: 'blur'
        }
      ],
      market: [
        {
          validator: validatePass('market'),
          trigger: 'blur'
        }
      ],
      cid_path: [
        {
          validator: validatePass('cid_path'),
          trigger: 'blur'
        }
      ],
      sales: [
        {
          validator: validatePass('sales'),
          trigger: 'blur'
        }
      ]
    })
    function formatter() {
      condition.report_title = condition.report_title.replace(/^\s*|\s*$/g, '')
    }
    function getDateRange(flage) {
      getDateRangeApi({ market: condition.market || 'rakuten' }).then((res) => {
        if (res.data.code === 20000) {
          const startMonth = new Date(res.data.data.startMonth)
          const endMonth = new Date(res.data.data.endMonth)
          state.monthOption = [
            { label: $t('$dashboard_pre_month'), value: '0000-00' }
          ]
          const arr = getMonthsInRange(startMonth, endMonth)
          arr.forEach((item) => {
            state.monthOption.push({ label: item, value: item })
          })
          if (flage) {
            condition.target_date = '0000-00'
          }
        }
      })
    }
    function getCategory(cid) {
      condition.cid_path = cid
    }
    function changeCondition(type) {
      if (type === 'start') {
        condition.sales_rise_start =
          state.price_start * 1 > 0
            ? state.price_start * 1000 - 500
            : state.price_start === '0'
            ? 0
            : ''
      } else {
        condition.sales_rise_end =
          state.price_end * 1 > 0
            ? state.price_end * 1000 + 499
            : state.price_end === '0'
            ? 499
            : ''
      }
    }
    getDateRange(false)
    function reset() {
      condition.market = 'rakuten'
      condition.target_date = '0000-00'
      condition.cid_path = ''
      condition.sales_rise_start = ''
      condition.sales_rise_end = ''
      condition.compare_type = 'yoy'
      condition.report_title = $t('$report_title2')
      state.price_start = ''
      state.price_end = ''
      state.categoryRef.init()
    }
    return {
      condition: toRaw(condition),
      ...toRefs(condition),
      ...toRefs(state),
      formatter,
      getDateRange,
      getCategory,
      changeCondition,
      reset,
      rules
    }
  }
}
</script>
