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
  align-items: center;
  background: #0c4d9e;
  display: flex;
  flex-direction: column;
  padding-top: 120px;

  a {
    // text-decoration: none;
    color: white;
  }

  h1 {
    color: white;
    font-family: inherit;
    font-size: 36px;
    font-weight: 500;
    line-height: 1.1;
    margin-bottom: 10px;
    margin-top: 20px;
  }

  p {
    color: white;
    text-align: center;
  }
}
</style>
