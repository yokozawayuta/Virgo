<template>
  <div class="bg">
    <img style="height: 128px; width: 91px" src="~assets/img/error-man.png" />
    <h1 class="text-center aj_white_text">error</h1>
    <a href="javascript:history.go(-1);">&gt;&gt;ここをクリックで戻る</a>
  </div>
</template>
<script>
import store from 'src/store/index.js'
export default {
  name: 'Error',
  setup() {
    store.commit('example/setBreadcrumb', 'blue')
  }
}
</script>
<style lang="scss" scoped>
.bg {
  background: #0c4d9e;
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-top: 120px;
  a{
    text-decoration:none;
    color:white
  }
  h1{
    color:white
  }
}
</style>
