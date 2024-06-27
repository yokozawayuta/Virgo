<template>
  <span v-text="msg"></span>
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
