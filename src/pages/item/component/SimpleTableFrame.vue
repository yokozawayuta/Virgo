<template>
  <div id="simpleFrame">
    <div class="Frameborder">
      <div class="header">
        <h4>
          <slot name="title"></slot>
        </h4>
        <q-space />
        <slot name="btns"></slot>
      </div>
      <div class="main">
        <slot name="content"></slot>
      </div>
    </div>
  </div>
</template>
<script>
import { defineComponent } from 'vue'

export default defineComponent({
  name: 'SimpleFrame',
  setup() {
    return {}
  }
})
</script>
<style lang="scss" scoped>
.header {
  background-image: linear-gradient(to right bottom, #116bdb 0%, #0d54ac 100%);
  background-repeat: repeat-x;

  border: 1px solid #ddd;
  box-sizing: border-box;
  border-radius: 8px 8px 0px 0px;
  height: 52px;
  display: flex;
  align-items: center;
}
h4 {
  color: white;
  font-size: 20px;
  font-weight: 500;
  margin: 0;
  margin-left: 15px;
  :deep(.q-icon) {
    color: rgba(13, 84, 172, 0.1) !important;
    text-shadow: 1px 1px 2px #116bdb, 0 0 0 #0a4186;
  }
}
.main {
  margin: 1px;
  border-top: unset;
  border-radius: 0px 0px 8px 8px;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
}
</style>
