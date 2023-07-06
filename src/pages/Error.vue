<template>
  <div class="bg">
    <img style="height: 128px; width: 91px" src="~assets/img/error-man.png" />
    <h1 class="text-center aj_white_text">error</h1>
    <p>
      {{ errorName }}
      <br />
      <a href="javascript:history.go(-1);">&gt;&gt;ここをクリックで戻る</a>
    </p>
  </div>
</template>
<script>
import { computed } from 'vue'

import store from 'src/store/index.js'
export default {
  name: 'Error',
  setup() {
    const errorName = computed(() => store.getters['example/getErrorMsg'])

    return {
      errorName
    }
  }
}
</script>
<style lang="scss" scoped>
.bg {
  background: #0c4d9e;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding-top: 120px;
  a {
    // text-decoration: none;
    color: white;
  }
  h1 {
    color: white;
    font-size: 36px;
    margin-top: 20px;
    margin-bottom: 10px;
    font-family: inherit;
    font-weight: 500;
    line-height: 1.1;
  }
  p {
    text-align: center;
    color: white;
  }
}
</style>
