<template>
  <div class="n-input-wrapper">
    <el-input v-bind="$attrs" @blur="handleValidate" :disabled="NDisabled">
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
    required: {},
    NDisabled: {}
  },
  emits: ['validateResult'],
  setup(props, { attrs, emit }) {
    const errorMsg = ref('')
    const isShow = ref(false)
    function handleValidate() {
      const value = attrs.modelValue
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
    return {
      errorMsg,
      handleValidate,
      isShow
    }
  }
}
</script>
<style>
.errorMsg {
  color: red;
  font-size: 14px;
  margin-bottom:-21px;
}
.n-input-wrapper {
  text-align: left;
}
</style>
