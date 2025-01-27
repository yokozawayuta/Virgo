<template>
  <div>
    <div class="Frameborder">
      <div class="header">
        <h4>
          <slot name="title"></slot>
        </h4>
        <q-space />
      </div>
      <div class="main">
        <slot name="content"></slot>
      </div>
    </div>
  </div>
</template>
<script>
export default {
  name: 'CommonFrame'
}
</script>
<style lang="scss" scoped>
.header {
  align-items: center;
  background-image: linear-gradient(to right bottom, #116bdb 0%, #0d54ac 100%);
  background-repeat: repeat-x;
  border: 1px solid #ddd;
  border-radius: 8px 8px 0 0;
  box-sizing: border-box;
  display: flex;
  height: 52px;
}

h4 {
  color: white;
  font-size: 20px;
  font-weight: 500;
  margin: 0;
  margin-left: 15px;

  :deep(.q-icon) {
    color: rgb(13 84 172 / 10%) !important;
    text-shadow: 1px 1px 2px #116bdb, 0 0 0 #0a4186;
  }
}

.btn {
  margin-left: 3px;

  :deep(span) {
    font-size: 14px;
  }
}

.btn:last-of-type {
  margin-right: 15px;
}

.main {
  border-radius: 0 0 8px 8px;
  border-top: unset;
  box-shadow: 0 4px 8px rgb(0 0 0 / 20%);
  margin: 1px;
}
</style>
