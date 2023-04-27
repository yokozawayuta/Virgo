<template>
  <div class="datepicker">
    <el-date-picker
      v-bind="$attrs"
      :type="type"
      :modelValue="modelValue"
      @update:modelValue="changeSelect"
      value-format="YYYY-MM-DD"
      :clearable="false"
    >
    </el-date-picker>
  </div>
</template>
<script>
export default {
  name: 'NSelect',
  props: ['modelValue', 'type'],
  emits: ['update:modelValue'],
  setup(props, { emit }) {
    function changeSelect(value) {
      emit('update:modelValue', value)
    }
    return {
      changeSelect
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
    .el-input__suffix::before{
      content: '';
      background: url('src/assets/img/datepicker-icon.png') no-repeat;
      background-size: 32px 31px;
      padding-right: 33px;
    }
  }
}
</style>
