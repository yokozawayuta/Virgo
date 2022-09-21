<template>
  <div>
  <Index></Index>
</div>
</template>

<script>
import { defineComponent } from 'vue'
import Index from 'src/pages/makerGrownth/Index'

export default defineComponent({
  name: 'IndexPage',
  components: {
    Index
  },
  setup() {
    function handleClick() {
      const a = this.$t('aa')
      console.log(a)
    }
    const options = [
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1
    ]
    return {
      handleClick,
      options
    }
  }
})
</script>
<style scoped></style>
