<template>
  <div class="report-condition">
    <p class="condition">
      <span class="condition-title">{{ $t('$dashboard_report_type') }}</span>
      <span class="condition-title">レポート簡易分析</span>
    </p>
    <p class="condition">
      <span class="condition-title">{{ $t('$dashboard_report_title') }}</span>
      <el-input
        v-model="condition.report_title"
        @input="textFormatter()"
        class="condition-input"
        maxlength="50"
      ></el-input>
    </p>
    <p class="condition">
      <span class="condition-title">自社ショップ</span>
      <el-select
        v-if="myShops.length > 0"
        @change="selectShop()"
        v-model="condition.shop_id"
      >
        <el-option
          v-for="shop of myShops"
          :key="shop.shop_id"
          :label="shop.shop_title"
          :value="shop.shop_id"
        ></el-option>
      </el-select>
      <el-input v-else disabled class="condition-input" maxlength="50">
        <el-option>-</el-option>
      </el-input>
    </p>
  </div>
</template>

<script setup>
import { defineProps, reactive, ref } from 'vue'
import { useRoute } from 'vue-router'

import { ElMessage } from 'element-plus'

const Mock = require('mockjs')

const route = useRoute()
const market = ref(route.query.Cpage || 'rakuten')

const props = defineProps({
  defaultCondition: {}
})

const condition = reactive({
  ...props.defaultCondition,
  report_title: '【 ショップ簡易分析】',
  shop_id: ''
})
const myShops = ref([])

const selectShop = () => {
  console.log(condition)
}

const textFormatter = () => {
  condition.report_title = condition.report_title.replace(/^\s*|\s*$/g, '')
}

const getMyShops = async () => {
  try {
    const response = await Mock.mock({
      code: 20000,
      message: 'ok',
      success: true,
      data: {
        rakuten_shops: [
          {
            shop_id: 'fdi3d',
            shop_title: 'AAA楽天'
          },
          {
            shop_id: 'dggrcf',
            shop_title: 'コーヒーショップ楽天'
          }
        ],
        amazon_shops: [],
        yahoo_shops: [
          {
            shop_id: 'fdi3d',
            shop_title: 'コーヒーショップYahoo店'
          }
        ]
      }
    })
    console.log(market.value)
    if (market.value === 'rakuten') {
      myShops.value = response.data.rakuten_shops
    } else if (market.value === 'yahoo') {
      myShops.value = response.data.yahooShops
    }
  } catch (e) {
    console.log(e)
    ElMessage('通信に失敗しました。')
  }
}

getMyShops()

defineExpose({
  condition
})
</script>
