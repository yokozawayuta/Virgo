<template>
  <div>
    <el-select
      :modelValue="modelValue"
      v-bind="$attrs"
      @update:modelValue="changeSelect"
      :disabled="isSelectDisabled"
    >
      <el-option
        v-for="item in dataList"
        :key="item.value"
        :label="item.label"
        :value="item.value"
      ></el-option>
    </el-select>
    <div class="errorMsg" v-if="isShow">{{ errorMsg }}</div>
  </div>
</template>
<script>
import { ref, computed } from 'vue'
export default {
  name: 'NSelect',
  props: {
    modelValue: {
      type: [String, Number, Boolean, Object, Array],
      default: () => ''
    },
    dataList: {
      type: Array,
      default: () => []
    },
    disabled: {
      type: Boolean,
      default: false
    }
  },
  emits: ['update:modelValue'],
  setup(props, { emit }) {
    const isShow = ref(false)
    const errorMsg = ref('')
    // const isSelectDisabled = ref(props.disabled)
    function changeSelect(value) {
      emit('update:modelValue', value)
    }
    const isSelectDisabled = computed(() => props.disabled)
    function showError(message) {
      isShow.value = true
      errorMsg.value = message
    }
    return {
      isShow,
      errorMsg,
      isSelectDisabled,
      changeSelect,
      showError
    }
  }
}
</script>
<style scoped lang="scss">
.el-form .el-select {
  width: 100%;
}
</style>
