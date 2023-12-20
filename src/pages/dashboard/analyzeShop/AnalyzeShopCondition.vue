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
        <span class="condition-title">レポート簡易分析</span>
      </el-form-item>
      <el-form-item :label="$t('$dashboard_report_title')" prop="report_title">
        <el-input
          v-model="condition.report_title"
          @input="textFormatter()"
          class="condition-input"
          maxlength="50"
        ></el-input>
      </el-form-item>
      <el-form-item label="モール" prop="market">
        <el-select
          v-model="condition.market"
          @change="updateMall"
          class="condition-select"
        >
          <el-option label="Rakuten" value="rakuten"></el-option>
          <el-option label="Yahoo" value="yahoo"></el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="自社ショップ" prop="platform_shop_code">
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
    </el-form>
  </div>
</template>

<script setup>
import { defineProps, onMounted, reactive, ref } from 'vue'

import { ElMessage } from 'element-plus'

import { getMyShop } from 'src/api/company'
import { $t } from 'src/boot/i18n'
import store from 'src/store/index.js'
const props = defineProps({
  defaultCondition: {}
})

const formRef = ref(null)

const condition = reactive({
  report_title: '【 ショップ簡易分析】',
  market: 'rakuten',
  ...props.defaultCondition
})
const rakutenShops = ref([])
const yahooShops = ref([])

const getAllAuthPro = (auth) => {
  return store.getters['example/getAllAuthPro'](auth)
}
const isStatTrendValid =
  (getAllAuthPro('StatSimpleController') &&
    !getAllAuthPro('StatSimpleInvisible')) ||
  (getAllAuthPro('StatSimpleController') &&
    !getAllAuthPro('YahooStatSimpleInvisible'))

const ruleForm = reactive({
  report_title: '',
  market: '',
  platform_shop_code: ''
})

const updateMall = () => {
  getMyShops()
}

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
    if (!isStatTrendValid && type === 'report_title') {
      ElMessage.error('権限がありません')
      callback(new Error(''))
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

const textFormatter = () => {
  condition.report_title = condition.report_title.replace(/^\s*|\s*$/g, '')
}

const getMyShops = async () => {
  try {
    const { data } = await getMyShop()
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
  } catch (e) {
    ElMessage('通信に失敗しました。')
  }
}

onMounted(() => {
  getMyShops()
})

defineExpose({
  condition,
  formRef
})
</script>
