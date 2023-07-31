<template>
  <div class="report-condition">
    <!-- <p class="condition">
      <span class="condition-title">{{ $t('$dashboard_report_type') }}</span>
      <span class="condition-title">
        {{ reportType === 7 ? $t('$report_title') : $t('$report_title1') }}
      </span>
    </p> -->
    <el-form
      class="shop-form"
      label-position="left"
      label-width="120px"
      :model="ruleForm"
      :rules="rules"
      ref="formRef"
    >
      <el-form-item :label="$t('$dashboard_report_type')">
        <span class="condition-title1">
          {{ reportType === 7 ? $t('$report_title') : $t('$report_title1') }}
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
      <el-form-item :label="$t('$market')">
        <el-select v-model="market" class="condition-select">
          <el-option label="Rakuten" value="rakuten"></el-option>
          <el-option label="Yahoo" value="yahoo"></el-option>
        </el-select>
      </el-form-item>
    </el-form>
    <!-- <p class="condition">
      <span class="condition-title">{{ $t('$dashboard_report_type') }}</span>
      <span class="condition-title">
        {{ reportType === 7 ? $t('$report_title') : $t('$report_title1') }}
      </span>
    </p> -->
    <!-- <p class="condition">
      <span class="condition-title">{{ $t('$dashboard_report_title') }}</span>
    </p>
    <p class="condition">
      <span class="condition-title">{{ $t('$market') }}</span>
      <el-select v-model="market" class="condition-select">
        <el-option label="Rakuten" value="rakuten"></el-option>
        <el-option label="Yahoo" value="yahoo"></el-option>
      </el-select>
    </p> -->
  </div>
</template>
<script>
import { reactive, toRefs, toRaw } from 'vue'

import { $t } from 'src/boot/i18n'

export default {
  props: ['defaultCondition', 'reportType'],
  setup(prop, { emit }) {
    const condition = reactive({
      market: 'rakuten',
      report_title:
        prop.reportType === 7 ? $t('$report_title') : $t('$report_title1'),
      ...prop.defaultCondition
    })
    const state = reactive({
      ruleForm: {
        report_title: ''
      },
      formRef: null
    })
    const validatePass = (rule, value, callback) => {
      if (!condition.report_title) {
        callback(new Error($t('$dashboard_warning')))
      }
      callback()
    }
    const rules = reactive({
      name: [
        {
          validator: validatePass,
          trigger: 'blur'
        }
      ]
    })
    function formatter() {
      condition.report_title = condition.report_title.replace(/^\s*|\s*$/g, '')
    }
    function reset() {
      condition.market = 'rakuten'
      condition.report_title =
        prop.reportType === 7 ? $t('$report_title') : $t('$report_title1')
    }
    return {
      condition: toRaw(condition),
      ...toRefs(condition),
      ...toRefs(state),
      formatter,
      reset,
      rules
    }
  }
}
</script>
