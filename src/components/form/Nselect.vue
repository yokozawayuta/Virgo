<template>
  <div>
    <el-select :modelValue="modelValue" v-bind="$attrs" @update:modelValue="changeSelect">
      <el-option v-for="item in dataList" :key="item.value" :label="item.label" :value="item.value" ></el-option>
    </el-select>
    <div class="errorMsg" v-if="isShow">{{ errorMsg }}</div>
  </div>
</template>
<script>
import { ref } from 'vue'
export default {
  name: 'NSelect',
  props: ['modelValue', 'dataList'],
  emits: ['update:modelValue'],
  setup(props, { emit }) {
    const isShow = ref(false)
    const errorMsg = ref('')
    function changeSelect(value) {
      emit('update:modelValue', value)
    }
    function showError(message) {
      isShow.value = true
      errorMsg.value = message
    }
    return {
      isShow,
      errorMsg,
      changeSelect,
      showError
    }
  }
}
</script>
<style scoped lang="scss">
.el-form .el-select{
  width: 100%;
}
</style>
