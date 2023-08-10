<template>
  <div class="report-condition">
    <p class="condition">
      <span class="condition-title">{{ $t('$dashboard_report_type') }}</span>
      <span class="condition-title">AIショップレポート</span>
    </p>
    <p class="condition">
      <span class="condition-title">{{ $t('$dashboard_report_title') }}</span>
      <el-input
        v-model="report_title"
        @input="formatter(e)"
        class="condition-input"
        maxlength="50"
      ></el-input>
    </p>
    <p class="condition">
      <span class="condition-title">
        {{ $t('$dashboard_shopCategory_10') }}
      </span>
    </p>
    <Category :cidPath="cid_path" :market="market"></Category>
    <p class="condition">
      <span class="condition-title">{{ $t('$dashboard_last_sales') }}</span>
      <el-input
        v-model="price_start"
        onkeyup="value=value.match(/^-?[0-9]\d*$/)||value.match(/-?/)"
        class="condition-input condition-input1"
        maxlength="50"
      ></el-input>
      <span class="b-m-30">〜</span>
      <el-input
        v-model="price_end"
        onkeyup="value=value.match(/^-?[0-9]\d*$/)||value.match(/-?/)"
        class="condition-input condition-input1"
        maxlength="50"
      ></el-input>
    </p>
  </div>
</template>

<script setup>
import { defineProps, reactive, ref } from 'vue'
import { useRoute } from 'vue-router'

// const Mock = require('mockjs')
import Category from '../compentent/category.vue'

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

const formatter = () => {
  condition.report_title = condition.report_title.replace(/^\s*|\s*$/g, '')
}

console.log(market, condition)
</script>
