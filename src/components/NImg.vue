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
  height: 60px;
  width: 60px;
}

.big-img {
  display: none;
  height: 200px;
  position: absolute;
  top: -50px;
  width: 200px;
}

.big-img:hover {
  display: block;
}

.n-img:hover + .big-img {
  display: block;
}
</style>
