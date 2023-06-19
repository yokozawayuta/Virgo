<template>
  <div class="report-condition">
    <p class="condition">
      <span class="condition-title">{{ $t('$dashboard_report_type') }}</span>
      <span class="condition-title">
        {{ reportType === 7 ? $t('$report_title') : $t('$report_title1') }}
      </span>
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
  props: ['defaultCondition', 'reportType'],
  setup(prop, { emit }) {
    const condition = reactive({
      market: 'rakuten',
      report_title:
        prop.reportType === 7 ? $t('$report_title') : $t('$report_title1'),
      ...prop.defaultCondition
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
      formatter,
      reset
    }
  }
}
</script>
