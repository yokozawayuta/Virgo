<template>
  <div>
    <el-select
      :modelValue="modelValue"
      v-bind="$attrs"
      @update:modelValue="changeSelect"
    >
      <el-option
        v-for="item in dataList"
        :key="item.value"
        :label="item.label"
        :value="item.value"
      >
        <span style="float: left">{{ item.label }}</span>
        <span style="color: #8492a6; float: right; font-size: 12px">
          {{ item.remark }}
        </span>
      </el-option>
    </el-select>
    <div class="errorMsg" v-if="isShow">{{ errorMsg }}</div>
  </div>
</template>
<script>
import { ref } from 'vue'
export default {
  name: 'NCustomSelect',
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
