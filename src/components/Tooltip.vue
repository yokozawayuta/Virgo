<template>
  <span class="toolTip">
    <q-icon name="help" class="tolltipIcon" />
    <q-tooltip class="bg-pink text-black" max-width="300px">{{ msg }} </q-tooltip>
  </span>
</template>
<script>
export default {
  name: 'ToolTip',
  props: {
    msg: String
  }
}
</script>
<style lang="scss" scoped>
.toolTip {
  display: inline-block;
  width: 19px;
  height: 22px;
  margin: 0 2px;
  cursor: pointer;
  vertical-align: bottom;
}
.tolltipIcon {
  font-size: 20px;
  color: #0690de;
}
:deep(.mbg-pink) {
  background-color: #fee5d5;
}
</style>
