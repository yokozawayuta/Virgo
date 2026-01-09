<template>
  <div style="position: relative">
    <el-select
      :modelValue="localValue"
      v-bind="$attrs"
      @update:modelValue="handleSelect"
      :disabled="disabled"
      :popper-class="'custom-select-dropdown'"
      value-key="value"
      placeholder="フォルダを選択"
    >
      <el-option
        v-for="item in dataList"
        :key="item.value"
        :label="item.label"
        :value="item"
      ></el-option>
      <!-- footerに重ならないようにするためのダミーの余白として機能 -->
      <el-option
        disabled
        value="spacer"
        style="height: 36px; cursor: default"
      ></el-option>
      <div class="custom-footer" @click="handleCreateNew">
        + フォルダを新規作成
      </div>
    </el-select>

    <div class="errorMsg" v-if="isShow">{{ errorMsg }}</div>
  </div>
</template>
<script>
import { ref, watch } from 'vue'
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
  emits: ['update:modelValue', 'openModal'],
  setup(props, { emit }) {
    const isShow = ref(false)
    const errorMsg = ref('')
    const localValue = ref(props.modelValue)

    function showError(message) {
      isShow.value = true
      errorMsg.value = message
    }

    const handleSelect = (selectedItem) => {
      emit('update:modelValue', selectedItem.value)
    }

    const handleCreateNew = () => {
      emit('openModal')
    }

    watch(
      [() => props.modelValue, () => props.dataList],
      ([newValue, newList]) => {
        const matched = newList.find(
          (item) => Number(item.value) === Number(newValue)
        )
        localValue.value = matched || ''
      },
      { immediate: true }
    )

    return {
      isShow,
      errorMsg,
      showError,
      handleSelect,
      handleCreateNew,
      localValue
    }
  }
}
</script>
<style scoped lang="scss">
.el-form .el-select {
  width: 100%;
}

.el-popper .el-select-dropdown__list .el-select-dropdown__item {
  height: 36px !important;
  line-height: 36px !important;
}

.new {
  border-top: 1px solid #999;
  font-weight: bold;
}

.custom-select-dropdown .el-select-dropdown__wrap {
  max-height: 300px;
  overflow-y: auto;
  padding-bottom: 50px; /* footer分のスペース確保 */
  position: relative;
}

.custom-select-dropdown .custom-footer {
  background: white;
  border-top: 1px solid #999;
  bottom: 0;
  cursor: pointer;
  font-weight: bold;
  left: 0;
  padding: 8px 12px;
  position: absolute;
  text-align: left;
  width: 100%;
}
</style>
