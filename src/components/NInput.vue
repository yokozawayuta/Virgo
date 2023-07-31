<template>
  <div class="n-input-wrapper">
    <el-input
      v-bind="$attrs"
      @blur="handleValidate"
      :disabled="NDisabled"
      :modelValue="modelValue"
      @update:modelValue="handleUpdate"
      ref="elInput"
    >
      <template v-for="(index, name) in $slots" v-slot:[name]>
        <slot :name="name"></slot>
      </template>
    </el-input>
    <div class="errorMsg" v-if="isShow">{{ errorMsg }}</div>
  </div>
</template>
<script>
import { ref } from 'vue'
export default {
  name: 'NInput',
  props: {
    validate: {},
    emptyMsg: {},
    required: {},
    NDisabled: {},
    modelValue: {}
  },
  emits: ['validateResult', 'update:modelValue'],
  setup(props, { attrs, emit }) {
    const errorMsg = ref('')
    const isShow = ref(false)
    function handleValidate() {
      setTimeout(() => {
        const value = props.modelValue
        if (props.required && value.trim() === '') {
          errorMsg.value = props.emptyMsg || ''
          isShow.value = true
          emit('validateResult', false)
          return
        }

        if (props.validate && value !== '') {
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
          return
        }

        isShow.value = false
        errorMsg.value = ''
        emit('validateResult', true)
      }, 100)
    }

    function handleUpdate(value) {
      emit('update:modelValue', value.trim())
    }

    const elInput = ref(null)
    return {
      errorMsg,
      handleValidate,
      isShow,
      handleUpdate,
      elInput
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
}
</style>
