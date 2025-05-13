<template>
  <div class="banner-layout">
    <div class="banner-layout-content">
      <slot />
    </div>
    <div class="banner-layout-image">
      <img src="~assets/img/questionnaire-banner.png" height="100" />
    </div>
  </div>
</template>

<script>
export default {
  name: 'BannerLayout'
}
</script>

<style lang="scss" scoped>
.banner-layout {
  box-sizing: border-box;
  display: flex;
  height: 120px;
  justify-content: space-between;
  margin-top: 10px;
}

.banner-layout-content {
  align-items: end;
  display: flex;
}
</style>
