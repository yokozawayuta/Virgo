<template>
  <div class="report-condition">
    <p class="condition">
      <span class="condition-title">{{ $t('$dashboard_report_type') }}</span>
      <span class="condition">AIショップ分析レポート</span>
    </p>
    <p class="condition">
      <span class="condition-title">{{ $t('$dashboard_report_title') }}</span>
      <el-input
        v-model="condition.report_title"
        class="condition-input"
        maxlength="50"
      ></el-input>
    </p>
    <p class="condition">
      <span class="condition-title">
        {{ $t('$dashboard_shopCategory_10') }}
      </span>
    </p>
    <p class="condition">
      <span class="condition-title">モール</span>
      <el-select
        v-model="condition.market"
        class="condition-select"
        @change="mallUpdated"
      >
        <el-option label="Rakuten" value="rakuten"></el-option>
        <el-option label="Yahoo" value="yahoo"></el-option>
      </el-select>
    </p>
    <Category
      :cidPath="condition.cid_path"
      :market="market()"
      @callback="getCategory"
    ></Category>
    <p class="condition">
      <span class="condition-title">ショップ</span>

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
    </p>

    <p class="condition">
      <span class="condition-title">
        {{ $t('$dashboard_shopCategory_6') }}
      </span>
      <el-select v-model="condition.date_range" class="condition-select">
        <el-option
          v-for="dateRange in dateRangeOptionsList"
          :label="dateRange.dateRangeTitle"
          :value="dateRange.value"
          :key="dateRange.value"
        ></el-option>
      </el-select>
    </p>
    <p class="condition">
      <span class="condition-title">{{ $t('$dashboard_month') }}</span>
      <el-select v-model="condition.target_date" class="condition-select">
        <el-option
          v-for="item in monthOptions"
          :key="item.value"
          :label="item.label"
          :value="item.value"
        ></el-option>
      </el-select>
    </p>
    <p class="condition">
      <span class="condition-title">
        {{ $t('$dashboard_month_compure') }}
      </span>
      <el-radio-group v-model="condition.compare_type" class="ml-4">
        <el-radio label="yoy" size="large" class="condition-title">
          {{ $t('$dashboard_yoy') }}
        </el-radio>
        <el-radio label="mom" size="large" class="condition-title">
          {{ $t('$dashboard_mom') }}
        </el-radio>
      </el-radio-group>
    </p>
    <p class="condition">
      <span class="condition-title">{{ $t('$dashboard_last_sales') }}</span>
      <el-input
        v-model="condition.sales_rise_start"
        onkeyup="value=value.match(/^-?[0-9]\d*$/)||value.match(/-?/)"
        class="condition-input condition-input1"
        maxlength="50"
      ></el-input>
      <span class="b-m-30">〜</span>
      <el-input
        v-model="condition.sales_rise_end"
        onkeyup="value=value.match(/^-?[0-9]\d*$/)||value.match(/-?/)"
        class="condition-input condition-input1"
        maxlength="50"
      ></el-input>
    </p>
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
  date_range: 'last3m',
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
}

const rakutenShops = ref([])
const yahooShops = ref([])

function getCategory(cid) {
  condition.cid_path = cid
}

const getShops = async () => {
  const { data } = await getNoticeShopList()
  rakutenShops.value = data.data.rakuten
  yahooShops.value = data.data.yahoo
  if (condition.market === 'rakuten' && rakutenShops.value.length > 0) {
    condition.platform_shop_code = rakutenShops.value[0].platform_shop_code
  } else if (condition.market === 'yahoo' && yahooShops.value.length > 0) {
    condition.platform_shop_code = yahooShops.value[0].platform_shop_code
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

onMounted(() => {
  initCondition()
  getShops()
  getDateRange()
})

defineExpose({
  condition
})
</script>
