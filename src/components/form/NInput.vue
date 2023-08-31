<template>
  <div>
    <el-input :modelValue="modelValue" v-bind="$attrs" @update:modelValue="changeSelect"></el-input>
    <div class="errorMsg" v-if="isShow">{{ errorMsg }}</div>
  </div>
</template>
<script>
import { ref } from 'vue'
export default {
  name: 'NInput',
  props: ['modelValue', 'dataList'],
  emits: ['update:modelValue'],
  setup(prop, { emit }) {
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
