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
      <span v-if="condition.market === 'rakuten'">
        <el-select v-model="condition.shop_id">
          <el-option
            v-for="shop of rakutenShops"
            :key="shop.shop_id"
            :label="shop.shop_title"
            :value="shop.shop_id"
          ></el-option>
        </el-select>
      </span>
      <span v-else>
        <el-select v-model="condition.shop_id">
          <el-option
            v-for="shop of yahooShops"
            :key="shop.shop_id"
            :label="shop.shop_title"
            :value="shop.shop_id"
          ></el-option>
        </el-select>
      </span>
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
  ...props.defaultCondition,
  report_title: '【 ショップ簡易分析】',
  shop_id: ''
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
  } catch (e) {
    ElMessage('通信に失敗しました。')
  }
}

onMounted(() => {
  getMyShops()
})

defineExpose({
  condition
})
</script>
