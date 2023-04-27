<template>
  <div :class="colorType">
    <el-button v-bind="$attrs" :disabled="disabled">
        <template v-for="(index, name) in $slots" v-slot:[name]>
        <slot :name="name"></slot>
        </template>
    </el-button>
  </div>
</template>
<script>
export default {
  name: 'NButton',
  props: {
    colorType: {
      default: 'blue' // blue green white orange, grey
    },
    disabled: {}
  }
}
</script>
