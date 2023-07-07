<template>
  <span v-html="msg"></span>
</template>
<script>
import { defineComponent } from 'vue'
export default defineComponent({
  name: 'v-html',
  props: {
    msg: String
  }
})
</script>
