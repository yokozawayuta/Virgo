<template>
  <div class="img-main">
    <img :src="imgUrl" class="n-img" :bind="$attrs" />
    <img :src="getNewUrl()" class="big-img" />
  </div>
</template>
<script>
export default {
  props: ['imgUrl'],
  setup(prop, emit) {
    function getNewUrl() {
      return prop.imgUrl
    }
    return {
      getNewUrl
    }
  }
}
</script>
<style lang="scss" scoped>
.img-main {
  position: relative;
}
.n-img {
  width: 60px;
  height: 60px;
}
.big-img {
  position: absolute;
  top: -50px;
  width: 200px;
  height: 200px;
  display: none;
}
.big-img:hover {
  display: block;
}
.n-img:hover + .big-img {
  display: block;
}
</style>
