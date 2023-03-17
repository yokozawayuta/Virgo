<template>
  <el-radio-group :modelValue="modelValue" v-bind="$attrs" @update:modelValue="changeSelect">
    <el-radio v-for="items in dataList" :key="items.value" :label="items.value">{{items.label}}</el-radio>
  </el-radio-group>
</template>
<script>
export default {
  name: 'NRadio',
  props: ['modelValue', 'dataList'],
  emits: ['update:modelValue'],
  setup(prop, { emit }) {
    function changeSelect(value) {
      emit('update:modelValue', value)
    }
    return {
      changeSelect
    }
  }
}
</script>
