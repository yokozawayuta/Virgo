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
      <span class="condition-title">モール</span>
      <el-select v-model="condition.market" class="condition-select">
        <el-option label="Rakuten" value="rakuten"></el-option>
        <el-option label="Yahoo" value="yahoo"></el-option>
      </el-select>
    </p>
    <p class="condition">
      <span class="condition-title">自社ショップ</span>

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
  </div>
</template>

<script setup>
import { defineProps, onMounted, reactive, ref } from 'vue'

import { ElMessage } from 'element-plus'

import { getMyShop } from 'src/api/company'

const props = defineProps({
  defaultCondition: {}
})

const condition = reactive({
  report_title: '【 ショップ簡易分析】',
  market: 'rakuten',
  ...props.defaultCondition
})
const rakutenShops = ref([])
const yahooShops = ref([])

const textFormatter = () => {
  condition.report_title = condition.report_title.replace(/^\s*|\s*$/g, '')
}

const getMyShops = async () => {
  try {
    const { data } = await getMyShop()
    rakutenShops.value = data.data.rakuten
    yahooShops.value = data.data.yahoo
    if (condition.market === 'rakuten' && rakutenShops.value.length > 0) {
      condition.platform_shop_code = rakutenShops.value[0].platform_shop_code
    } else if (condition.market === 'yahoo' && yahooShops.value.length > 0) {
      condition.platform_shop_code = yahooShops.value[0].platform_shop_code
    }
  } catch (e) {
    ElMessage('通信に失敗しました。')
  }
}

onMounted(() => {
  getMyShops()
})

defineExpose({
  condition,
  ...condition
})
</script>
