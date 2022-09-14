<template>
  <div>
    <Condition />
  </div>
</template>

<script>
import { defineComponent } from 'vue'
import Condition from 'src/pages/makerGrownth/Condition'
export default defineComponent({
  name: 'IndexPage',
  components: {
    Condition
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
