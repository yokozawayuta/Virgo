<template>
  <div class="n-input-wrapper">
    <el-input
      v-bind="$attrs"
      @blur="handleValidate"
      :disabled="NDisabled"
      v-model="modelValue"
      ref="elInput"
      class="input"
    >
      <template v-for="(index, name) in $slots" v-slot:[name]>
        <slot :name="name"></slot>
      </template>
    </el-input>
    <el-button @click="handleEmitClick" class="btn">
      <slot name="button">{{ buttonLabel }}</slot>
    </el-button>
    <div class="errorMsg" v-if="isShow">{{ errorMsg }}</div>
  </div>
</template>
<script>
import { ref } from 'vue'
export default {
  name: 'NInputWithBtn',
  props: {
    validate: {},
    required: {},
    NDisabled: {},
    initValue: {},
    buttonLabel: {}
  },
  emits: ['validateResult', 'click'],
  setup(props, { attrs, emit }) {
    const errorMsg = ref('')
    const isShow = ref(false)
    const modelValue = ref(props.initValue)
    function handleValidate() {
      const value = modelValue.value
      if (props.validate) {
        if (props.required || value !== '') {
          props
            .validate(value)
            .then(() => {
              isShow.value = false
              errorMsg.value = ''
              emit('validateResult', true)
            })
            .catch((message) => {
              errorMsg.value = message
              isShow.value = true
              emit('validateResult', false)
            })
        } else {
          isShow.value = false
          errorMsg.value = ''
          emit('validateResult', true)
        }
      }
    }

    function handleEmitClick() {
      emit('click', modelValue.value)
    }
    const elInput = ref(null)

    function clear() {
      modelValue.value = ''
    }
    return {
      errorMsg,
      handleValidate,
      isShow,
      handleEmitClick,
      elInput,
      modelValue,
      clear
    }
  }
}
</script>
<style lang="scss" scoped>
.errorMsg {
  color: red;
  font-size: 14px;
  margin-bottom: -21px;
}
.n-input-wrapper {
  text-align: left;
  display: inline-flex;
  align-items: center;
}
.btn {
  height: 34px !important;
  color: #fff;
  background-color: #337ab7;
  border-color: #2e6da4;
  margin-left: 0px;
  /* line-height: 34px; */
  /* padding: 0; */
  padding: 7px 12px !important;
  border-left: 0px;
  border-radius: 0 5px 5px 0 !important;
}
:deep(.input .el-input__wrapper) {
  border-right: 0px;
  border-radius: 5px 0 0 5px;
}
</style>
