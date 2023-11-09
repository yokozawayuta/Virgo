<template>
  <div class="datepicker">
    <el-date-picker
      :disabled-date="disabledDate"
      v-bind="$attrs"
      format="YYYY-MM-DD"
      value-format="YYYY-MM-DD"
      type="date"
      :modelValue="modelValue"
      @update:modelValue="changeSelect"
      :clearable="false"
      :prefix-icon="DateIcon"
    ></el-date-picker>
  </div>
</template>
<script>
import { useRoute } from 'vue-router'

import { getLocal } from 'src/pages/shop/list/compare/compare'

import DateIcon from './DateIcon'
export default {
  name: 'NDatePicker',

  props: ['modelValue'],
  emits: ['update:modelValue'],
  setup(props, { emit }) {
    const route = useRoute()
    function changeSelect(value) {
      emit('update:modelValue', value)
    }
    const dayRange = getLocal(
      (route.query.Cpage || 'rakuten') + 'shop-dateRange'
    ).dayRange
    const disabledDate = (time) => {
      if (
        time.getTime() > new Date(dayRange.end).getTime() ||
        time.getTime() < new Date(dayRange.start).getTime() - 3600 * 24 * 1000
      ) {
        return true
      }
      return false
    }
    return {
      changeSelect,
      disabledDate,
      DateIcon
    }
  }
}
</script>
<style scoped lang="scss">
.datepicker {
  :deep(.el-date-editor) {
    padding: 0;
    position: relative;
    width: 148px;

    // .el-input__prefix {
    //   display: none;
    // }

    .el-input__wrapper {
      padding: 0 0 0 12px;
    }
  }
}
</style>
