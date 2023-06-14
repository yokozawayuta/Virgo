<template>
  <div class="report-condition">
    <p class="condition">
      <span class="condition-title">{{ $t('$dashboard_report_type') }}</span>
      <span>{{ $t('$dashboard_report_type') }}</span>
    </p>
    <p class="condition">
      <span class="condition-title">{{ $t('$dashboard_report_title') }}</span>
      <el-input v-model="report_name" class="condition-input"></el-input>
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
import { reactive, toRefs } from 'vue'

export default {
  props: ['defaultCondition'],
  setup(prop, { emit }) {
    const condition = reactive({
      market: 'rakuten',
      report_name: '',
      ...prop.defaultCondition
    })
    return {
      ...toRefs(condition)
    }
  }
}
</script>
