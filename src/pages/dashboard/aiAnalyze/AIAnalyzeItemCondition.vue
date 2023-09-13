<template>
  <div class="report-condition">
    <p class="condition">
      <span class="condition-title">{{ $t('$dashboard_report_type') }}</span>
      <span class="condition-title">AI商品分析レポート</span>
    </p>
    <p class="condition">
      <span class="condition-title">{{ $t('$dashboard_report_title') }}</span>
      <el-input
        v-model="condition.report_title"
        class="condition-input"
        maxlength="50"
      ></el-input>
    </p>
    <Category
      :cidPath="cid_path"
      :market="market"
      @callback="getCategory"
    ></Category>
    <p class="condition">
      <span class="condition-title">
        {{ $t('$dashboard_shopCategory_10') }}
      </span>
    </p>
    <Category :cidPath="cid_path" :market="market"></Category>
    <p class="condition">
      <span class="condition-title">
        {{ $t('$dashboard_newItem_10') }}
        <Tooltip :msg="$t('$dashboard_newItem_11')"></Tooltip>
      </span>
      <el-input
        v-model.number="rate"
        :max="2 ** 31"
        @input="formatterNum('rate')"
        class="condition-input condition-input2"
      ></el-input>
      %
    </p>
    <p class="condition">
      <span class="condition-title">
        {{ $t('$dashboard_newItem_12') }}
        <br />
        {{ $t('$dashboard_newItem_13') }}
        <Tooltip :msg="$t('$dashboard_newItem_14')"></Tooltip>
      </span>
      <el-input
        v-model.number="last_7_sales_start"
        :max="2 ** 31"
        @input="formatterNum('last_7_sales_start')"
        class="condition-input condition-input2"
      ></el-input>
      〜
      <el-input
        v-model.number="last_7_sales_end"
        :max="2 ** 31"
        @input="formatterNum('last_7_sales_end')"
        class="condition-input condition-input2"
      ></el-input>
    </p>
    <p class="condition">
      <span class="condition-title">
        {{ $t('$dashboard_newItem_15') }}
        <Tooltip :msg="$t('$dashboard_newItem_16')"></Tooltip>
      </span>
      <el-input
        v-model.number="price_start"
        :max="2 ** 31"
        @input="formatterNum('price_start')"
        class="condition-input condition-input2"
      ></el-input>
      〜
      <el-input
        v-model.number="price_end"
        :max="2 ** 31"
        @input="formatterNum('price_end')"
        class="condition-input condition-input2"
      ></el-input>
    </p>
  </div>
</template>

<script setup>
import { defineProps, onMounted, reactive, ref } from 'vue'
import { useRoute } from 'vue-router'

import { Tooltip } from 'src/components/index.js'

import Category from '../compentent/category.vue'
// const Mock = require('mockjs')

const route = useRoute()
const market = ref(route.query.Cpage || 'rakuten')

const props = defineProps({
  defaultCondition: {}
})

const condition = reactive({
  ...props.defaultCondition,
  report_title: '【 AIレポート】',
  shop_id: ''
})

const formatterNum = (key) => {
  condition[key] = (condition[key] + '').replace(/\D/g, '')
}

onMounted(() => {
  // getShops()
  console.log(condition)
  console.log('ddpppppp')
})

defineExpose({
  condition
})
</script>

<!-- <style lang="scss" scoped>
:deep(.condition-input2) {
  width: 170px !important;
} -->
