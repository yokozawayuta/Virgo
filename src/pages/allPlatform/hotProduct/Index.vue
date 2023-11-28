<template>
  <div>
    <TopCondition v-model="condition" @search="search"></TopCondition>
    <Result></Result>
  </div>
</template>
<script>
import { computed } from 'vue'

import Result from './Result'
import TopCondition from './TopCondition'
export default {
  name: 'Index',
  components: { TopCondition, Result },
  props: { modelValue: {} },

  setup(props, { emit }) {
    const condition = computed({
      get: () => props.modelValue,
      set: (newVal) => {
        emit('update:modelValue', newVal)
      }
    })

    function search() {
      console.log(condition)
    }
    return { condition, search }
  }
}
</script>
