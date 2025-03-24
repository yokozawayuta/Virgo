<template>
  <div class="nps-banner">
    <a :href="banner1.url" target="_blank">
      <img :src="banner1.src" alt="アンケート" style="height: 75px;" />
    </a>
  </div>
</template>

<script>
import { reactive, toRefs } from 'vue'

export default {
  name: 'NpsBanner',
  setup() {
    const state = reactive({
      banner1: {
        src: require('src/assets/img/nps.png'),
        url: 'https://share.hsforms.com/1hz9tVFQISBWacrJr-Apcng3vplx'
      }
    })

    return {
      ...toRefs(state)
    }
  }
}
</script>

<style scoped>
.nps-banner {
  position: absolute;
  right: 18rem;
  top: 20px;
}
</style>
