<template>
  <el-select :modelValue="modelValue" v-bind="$attrs" @update:modelValue="changeSelect">
    <el-option v-for="item in dataList" :key="item.value" :label="item.label" :value="item.value" ></el-option>
  </el-select>
</template>
<script>
export default {
  name: 'Nselect',
  props: ['modelValue', 'dataList'],
  emits: ['update:modelValue'],
  setup(props, { emit }) {
    function changeSelect(value) {
      emit('update:modelValue', value.trim())
    }
    return {
      changeSelect
    }
  }
}
</script>
