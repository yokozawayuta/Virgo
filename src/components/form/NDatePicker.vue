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
    >
    </el-date-picker>
  </div>
</template>
<script>
import { getCompareShop } from 'src/pages/shop/list/compare/compare'
export default {
  name: 'NSelect',
  props: ['modelValue'],
  emits: ['update:modelValue'],
  setup(props, { emit }) {
    function changeSelect(value) {
      emit('update:modelValue', value)
    }
    const dayRange = getCompareShop('shop-dateRange').dayRange
    console.log(dayRange)
    const disabledDate = (time) => {
      // s
      // let year = new Date().getFullYear()
      // let month = new Date().month() * 1 + 1
      // const day = new Date().getDate()
      // if (month < 2) {
      //   year = year - 2
      //   month = month - 2 + 12
      // } else {
      //   year = year - 1
      //   month = month - 2
      // }

      // 日次只能选择今天之前的时间
      if (time.getTime() > new Date(dayRange.end).getTime() || time.getTime() < new Date(dayRange.start).getTime()) {
        return true
      }

      return false
    }
    return {
      changeSelect,
      disabledDate
    }
  }
}
</script>
<style scoped lang="scss">
.datepicker{
  :deep(.el-date-editor) {
    position: relative;
    width: 148px;
    padding: 0px ;
    .el-input__prefix {
      display: none;
    }
    .el-input__wrapper{
      padding: 0 0px 0 12px
    }
    .el-input__inner {
      background: url('src/assets/img/datepicker-icon.png') no-repeat;
      background-position-x:right;
    }
  }
}
</style>
