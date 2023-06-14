<template>
  <div class="report-condition">
    <p class="condition">
      <span class="condition-title">{{ $t('$dashboard_report_type') }}</span>
      <span>{{ $t('$dashboard_report_type') }}</span>
    </p>
    <p class="condition">
      <span class="condition-title">{{ $t('$dashboard_report_title') }}</span>
      <el-input v-model="report_title" class="condition-input"></el-input>
    </p>
    <p class="condition">
      <span class="condition-title">{{ $t('$market') }}</span>
      <el-select v-model="market" class="condition-select">
        <el-option label="Rakuten" value="rakuten"></el-option>
        <el-option label="Yahoo" value="yahoo"></el-option>
      </el-select>
    </p>
  </div>
</template>
<script>
import { reactive, toRefs, toRaw } from 'vue'

import { $t } from 'src/boot/i18n'

export default {
  props: ['defaultCondition', 'emptyReport', 'reportType'],
  setup(prop, { emit }) {
    const condition = reactive({
      market: 'rakuten',
      report_title:
        prop.reportType === 7 ? $t('$report_title') : $t('$report_title1'),
      ...prop.defaultCondition
    })
    return {
      condition: toRaw(condition),
      ...toRefs(condition)
    }
  }
}
</script>
