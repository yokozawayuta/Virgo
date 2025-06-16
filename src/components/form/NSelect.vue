<template>
  <div>
    <el-select
      :modelValue="modelValue"
      v-bind="$attrs"
      @update:modelValue="changeSelect"
      :disabled="disabled"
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
import { ref } from 'vue'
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
  setup(props, { emit, expose }) {
    const isShow = ref(false)
    const errorMsg = ref('')
    // const isSelectDisabled = ref(props.disabled)
    function changeSelect(value) {
      emit('update:modelValue', value)
    }

    function showError(message) {
      isShow.value = true
      errorMsg.value = message
    }

    function reset() {
      if (props.dataList && props.dataList.length > 0) {
        emit('update:modelValue', props.dataList[0].value)
      } else {
        emit('update:modelValue', '')
      }
    }

    expose({
      reset
    })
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
.el-form .el-select {
  width: 100%;
}
</style>
