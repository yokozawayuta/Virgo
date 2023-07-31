<template>
  <q-btn :icon="iconLeft" :icon-right="iconRight" :label="label">
    <slot></slot>
  </q-btn>
</template>
<script>
export default {
  name: 'NormalBtn',
  props: {
    iconLeft: {
      type: String
    },
    iconRight: {
      type: String
    },
    label: {
      type: String
    }
  }
}
</script>
<style lang="scss" scoped>
.q-btn {
  background: #fff;
  border: 1px solid #95abd0;
  border-radius: 8px;
  box-sizing: border-box;
  color: #131523;
  font-family: "Noto Sans";
  font-size: 12px;
  font-style: normal;
  font-weight: normal;
  height: 36px;
  line-height: 16px;
  min-height: unset;
  padding: 4px 20px;

  :deep(.q-icon) {
    font-size: 12px;
    margin-right: 0;
  }
}

.q-btn::before {
  box-shadow: unset;
}
</style>
