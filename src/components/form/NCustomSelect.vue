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
        <span
          v-if="isShowRemark"
          style="color: #8492a6; float: right; font-size: 12px"
        >
          {{ item.remark }}
        </span>
      </el-option>
    </el-select>
    <div class="errorMsg" v-if="isShow">{{ errorMsg }}</div>
  </div>
</template>
<script>
import { ref, computed } from 'vue'
export default {
  name: 'NCustomSelect',
  props: {
    modelValue: {
      type: [String, Number, Object],
      required: true
    },
    dataList: {
      type: Array,
      required: true
    },
    language: {
      type: String,
      default: 'ja'
    }
  },
  emits: ['update:modelValue'],
  setup(props, { emit }) {
    const isShow = ref(false)
    const isShowRemark = computed(() => props.language !== 'ja')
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
      isShowRemark,
      errorMsg,
      changeSelect,
      showError
    }
  }
}
</script>
