<template>
  <div :class="colorType" style="width: fit-content;">
    <el-button v-bind="$attrs" :disabled="disabled" @click ="stopClick">
        <template v-for="(index, name) in $slots" v-slot:[name]>
        <slot :name="name"></slot>
        </template>
    </el-button>
  </div>
</template>
<script>
export default {
  name: 'NButton',
  emit: ['click'],
  props: {
    colorType: {
      default: 'blue' // blue green white orange, grey
    },
    disabled: {}
  },
  setup(props, { emit }) {
    function stopClick(e) {
      e.preventDefault()
      e.stopPropagation()
    }
    return {
      stopClick
    }
  }
}
</script>
