<template>
  <div>
    <Index></Index>
  </div>
</template>

<script>
import { defineComponent } from 'vue'

import Index from '@/pages/growth/Index'
export default defineComponent({
  name: 'IndexPage',
  components: {
    Index
  },
  setup() {
    return {}
  }
})
</script>
