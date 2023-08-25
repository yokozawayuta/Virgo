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
        <span class="condition-title">
          {{ $t('$dashboard_report_3') }}
        </span>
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
        <el-select v-model="market" class="condition-select">
          <el-option label="Rakuten" value="rakuten"></el-option>
          <el-option label="Yahoo" value="yahoo"></el-option>
        </el-select>
      </el-form-item>

      <el-form-item :label="$t('$condition11')" prop="shopName">
        <el-select
          v-if="selectList?.length > 0"
          class="multiple-select"
          v-model="shops"
          @change="changeShops"
          multiple
        >
          <el-option
            v-for="item in selectList"
            :key="item.platform_shop_code"
            :label="item.shop_title"
            :value="item.platform_shop_code"
          />
        </el-select>
        <el-input
          v-else
          v-model="noShop"
          disabled
          class="condition-input"
          maxlength="50"
        ></el-input>
      </el-form-item>

      <el-form-item :label="$t('$dashboard_shopCategory_6')">
        <el-select v-model="date_range" class="condition-select">
          <el-option
            v-for="dateRange in dateRangeOptions"
            :label="dateRange.dateRangeTitle"
            :value="dateRange.value"
            :key="dateRange.value"
          ></el-option>
        </el-select>
      </el-form-item>

      <el-form-item
        label=""
        label-width="0"
        v-if="date_range === 'fixed_date'"
        prop="date_range"
      >
        <NDatePicker
          v-model="fixed_date_start"
          :clearable="false"
        ></NDatePicker>
        <span class="b-margin30">〜</span>
        <NDatePicker v-model="fixed_date_end" :clearable="false"></NDatePicker>
      </el-form-item>

      <el-form-item :label="$t('$dashboard_shopCategory_7')">
        <el-radio-group v-model="date_type" @change="changeDateType">
          <el-radio label="month">
            {{ $t('$dashboard_shopCategory_8') }}
          </el-radio>
          <el-radio label="day">{{ $t('$daily') }}</el-radio>
        </el-radio-group>
      </el-form-item>

      <el-form-item
        :label="$t('$dashboard_shopCategory_10')"
        v-if="date_type === 'month'"
      ></el-form-item>

      <el-form-item label="" label-width="0" prop="cid_path">
        <DashboardCategorySales
          v-if="date_type === 'month'"
          ref="categoryRef"
          :date_range="date_range"
          :cidPath="cid_path"
          :market="market"
          :dateEnd="fixed_date_end"
          :dateStart="fixed_date_start"
          :platform_shop_codes="platform_shop_codes"
          @callback="getCategory"
        ></DashboardCategorySales>
      </el-form-item>
    </el-form>
    <!-- <p class="condition">
      <span class="condition-title">{{ $t('$dashboard_report_type') }}</span>
      <span class="condition-title">
        {{ $t('$dashboard_report_3') }}
      </span>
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
      <el-select v-model="market" class="condition-select">
        <el-option label="Rakuten" value="rakuten"></el-option>
        <el-option label="Yahoo" value="yahoo"></el-option>
      </el-select>
    </p> -->
    <!-- <p class="condition">
      <span class="condition-title">{{ $t('$condition11') }}</span>
      <el-select
        v-if="selectList?.length > 0"
        class="multiple-select"
        v-model="shops"
        @change="changeShops"
        multiple
      >
        <el-option
          v-for="item in selectList"
          :key="item.platform_shop_code"
          :label="item.shop_title"
          :value="item.platform_shop_code"
        />
      </el-select>
      <el-input
        v-else
        v-model="noShop"
        disabled
        class="condition-input"
        maxlength="50"
      ></el-input>
    </p> -->
    <!-- <p class="condition">
      <span class="condition-title">{{ $t('$dashboard_shopCategory_6') }}</span>
      <el-select v-model="date_range" class="condition-select">
        <el-option
          v-for="dateRange in dateRangeOptions"
          :label="dateRange.dateRangeTitle"
          :value="dateRange.value"
          :key="dateRange.value"
        ></el-option>
      </el-select>
    </p> -->
    <!-- <p class="condition" v-if="date_range === 'fixed_date'">
      <NDatePicker v-model="fixed_date_start" :clearable="false"></NDatePicker>
      <span class="b-margin30">〜</span>
      <NDatePicker v-model="fixed_date_end" :clearable="false"></NDatePicker>
    </p> -->
    <!-- <p class="condition">
      <span class="condition-title">{{ $t('$dashboard_shopCategory_7') }}</span>
      <el-radio-group v-model="date_type" @change="changeDateType">
        <el-radio label="month">{{ $t('$dashboard_shopCategory_8') }}</el-radio>
        <el-radio label="day">{{ $t('$daily') }}</el-radio>
      </el-radio-group>
    </p> -->
    <!-- <p class="condition" v-if="date_type === 'month'">
      <span class="condition-title">
        {{ $t('$dashboard_shopCategory_10') }}
      </span>
    </p> -->
    <!--
    <DashboardCategorySales
      v-if="date_type === 'month'"
      ref="categoryRef"
      :date_range="date_range"
      :cidPath="cid_path"
      :market="market"
      :dateEnd="fixed_date_end"
      :dateStart="fixed_date_start"
      :platform_shop_codes="platform_shop_codes"
      @callback="getCategory"
    ></DashboardCategorySales> -->
  </div>
</template>
<script>
import { reactive, toRefs, toRaw, computed, watch, nextTick } from 'vue'

import { cloneDeep } from 'lodash'

import { getNoticeShopList } from 'src/api/dashboard'
import { $t } from 'src/boot/i18n'
import {
  dateIsSameOrBefore,
  dayRangInDay,
  getDateArray,
  getLastMonth
} from 'src/util'

import NDatePicker from 'src/components/form/NDatePicker.vue'

import DashboardCategorySales from '../compentent/dashboardCategorySales.vue'

// import CategorySales from '../compentent/dashboardCategorySales.vue'

export default {
  components: { DashboardCategorySales, NDatePicker },
  props: ['defaultCondition', 'reportType', 'fakeDateType', 'emptyReport'],
  setup(prop, { emit }) {
    const condition = reactive({
      market: 'rakuten',
      report_title: $t('$report_title3'),
      platform_shop_codes: [],
      date_range: prop.fakeDateType === 'month' ? 'last3m' : 'last14d',
      date_type: prop.fakeDateType === 'month' ? 'month' : 'day',
      fixed_date_start: '',
      fixed_date_end: '',
      noShop: '未追加',
      cid_path: '',
      ...prop.defaultCondition
    })
    const state = reactive({
      shopList: {},
      categoryRef: null,
      selectList: [],
      shops: [],
      selectShopCode: [],
      dateRangeOptions: [],
      ruleForm: {
        report_title: ''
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
        if (type === 'shopName' && !condition.platform_shop_codes) {
          callback(new Error($t('$warning_shop')))
        }
        if (type === 'shopName' && condition.platform_shop_codes.length > 5) {
          callback(new Error($t('$warning_shops_5')))
        }
        if (type === 'shopName' && condition.platform_shop_codes.length < 1) {
          callback(new Error($t('$warning_shop')))
        }
        if (type === 'date_range') {
          if (!condition.date_range) {
            callback(new Error($t('$warning_date')))
          }
          if (
            condition.date_type === 'day' &&
            condition.date_range === 'fixed_date'
          ) {
            if (!condition.fixed_date_start || !condition.fixed_date_end) {
              callback(new Error($t('$warning_date')))
            }
            if (
              !dateIsSameOrBefore(
                condition.fixed_date_start,
                condition.fixed_date_end
              )
            ) {
              callback(new Error($t('$compare_info7')))
            }
            if (
              !dayRangInDay(
                condition.fixed_date_start,
                condition.fixed_date_end,
                14
              )
            ) {
              callback(new Error($t('$dashboard_warning9')))
            }
          }
        }
        if (type === 'cid_path' && condition.date_type === 'month') {
          if (!condition.cid_path) {
            callback(new Error($t('$warning_category')))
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
      shopName: [
        {
          validator: validatePass('shopName'),
          trigger: 'blur'
        }
      ],
      date_range: [
        {
          validator: validatePass('date_range'),
          trigger: 'blur'
        }
      ],
      cid_path: [
        {
          validator: validatePass('cid_path'),
          trigger: 'blur'
        }
      ]
    })
    state.shops = cloneDeep(condition.platform_shop_codes)
    const dateRangeOptionsList = {
      month: [
        {
          dateRangeTitle: $t('$dashboard_shopCategory_11'),
          value: 'last3m'
        },
        {
          dateRangeTitle: $t('$dashboard_shopCategory_12'),
          value: 'last6m'
        },
        {
          dateRangeTitle: $t('$dashboard_shopCategory_24'),
          value: 'last12m'
        },
        {
          dateRangeTitle: $t('$dashboard_shopCategory_25'),
          value: 'last14m'
        }
      ],
      day: [
        {
          dateRangeTitle: $t('$dashboard_shopCategory_26'),
          value: 'last14d'
        },
        {
          dateRangeTitle: $t('$dashboard_shopCategory_15'),
          value: 'fixed_date'
        }
      ]
    }
    state.dateRangeOptions = dateRangeOptionsList[condition.date_type]
    watch(
      () => condition.market,
      (newVal, oldVal) => {
        condition.platform_shop_codes = []
        state.shops = []
        condition.cid_path = ''
      }
    )
    watch(
      () => condition.date_type,
      (newVal, oldVal) => {
        if (newVal === 'month') {
          condition.date_range = 'last3m'
          state.dateRangeOptions = dateRangeOptionsList.month
        } else {
          state.formRef.clearValidate()
          condition.date_range = 'last14d'
          state.dateRangeOptions = dateRangeOptionsList.day
          condition.fixed_date_start = ''
          condition.fixed_date_end = ''
        }
      },
      {
        deep: true
      }
    )
    watch(
      () => condition.date_range,
      (newVal, oldVal) => {
        if (newVal === 'last3m') {
          condition.fixed_date_start = getLastMonth(3, 'month')[0]
          condition.fixed_date_end = getLastMonth(3, 'month')[1]
        } else if (newVal === 'last6m') {
          condition.fixed_date_start = getLastMonth(6, 'month')[0]
          condition.fixed_date_end = getLastMonth(6, 'month')[1]
        } else if (newVal === 'last12m') {
          condition.fixed_date_start = getLastMonth(12, 'month')[0]
          condition.fixed_date_end = getLastMonth(12, 'month')[1]
        } else if (newVal === 'last14m') {
          condition.fixed_date_start = getLastMonth(14, 'month')[0]
          condition.fixed_date_end = getLastMonth(14, 'month')[1]
        }
        if (newVal === 'fixed_date') {
          condition.fixed_date_start = getDateArray(14, 'day', 2)[13]
          condition.fixed_date_end = getDateArray(14, 'day', 2)[0]
        }
      },
      {
        deep: true,
        immediate: true
      }
    )
    state.selectList = computed(() => {
      return state.shopList[condition.market]
    })
    function formatter() {
      condition.report_title = condition.report_title.replace(/^\s*|\s*$/g, '')
    }
    function getShopList() {
      getNoticeShopList().then((res) => {
        if (res.data.code === 20000) {
          state.shopList = res.data.data
          if (prop.emptyReport) {
            state.shopList.rakuten.forEach((item, index) => {
              if (index < 5) {
                condition.platform_shop_codes.push(item.platform_shop_code)
                state.shops.push(item.platform_shop_code)
              }
            })
          } else {
            const arr = cloneDeep(condition.platform_shop_codes)
            condition.platform_shop_codes = []
            state.shops = []
            arr.forEach((item) => {
              let flag = false
              state.shopList[condition.market].forEach((items) => {
                if (item === items.platform_shop_code) {
                  flag = true
                }
              })
              if (flag) {
                condition.platform_shop_codes.push(item)
                state.shops.push(item)
              }
            })
          }
          if (condition.date_type === 'month') {
            nextTick(() => {
              state.categoryRef.init()
            })
          }
        } else {
          state.shopList = {}
        }
      })
    }
    function getCategory(cidPath) {
      condition.cid_path = cidPath
      state.formRef.validateField('cid_path')
    }
    function changeShops(param) {
      condition.platform_shop_codes = cloneDeep(state.shops)
      state.formRef.validateField('shopName')
      if (condition.date_type === 'month') {
        nextTick(() => {
          state.categoryRef.init(true)
        })
      }
    }
    getShopList()
    function changeDateType() {
      if (condition.date_type === 'month') {
        nextTick(() => {
          state.categoryRef.init(true) // cid_path制空
        })
      }
    }
    return {
      condition: toRaw(condition),
      ...toRefs(condition),
      ...toRefs(state),
      formatter,
      getCategory,
      changeShops,
      changeDateType,
      rules
    }
  }
}
</script>
