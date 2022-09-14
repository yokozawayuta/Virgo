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
  background: #ffffff;
  border: 1px solid #95abd0;
  box-sizing: border-box;
  border-radius: 3px;
  padding: 4px 12px 4px 12px;
  height: 36px;
  min-height: unset;
  font-size: 12px;
  color: #131523;
  font-family: Noto Sans;
  font-style: normal;
  font-weight: normal;
  font-size: 12px;
  line-height: 16px;
  :deep(.q-icon) {
    font-size: 12px;
    margin-right: 0px;
  }
}
.q-btn:before {
  box-shadow: unset;
}
</style>
