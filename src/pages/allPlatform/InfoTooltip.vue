<template>
  <span class="toolTip">
    <q-icon name="fas fa-info-circle"></q-icon>
    <q-tooltip class="bg-pink text-black" max-width="300px">
      {{ msg }}
    </q-tooltip>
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
  cursor: pointer;
  display: inline-block;
  height: 22px;
  line-height: 22px;
  margin: 0 2px;
  vertical-align: bottom;
  width: 19px;
}

.tolltipIcon {
  color: #0690de;
  font-size: 20px;
}

:deep(.mbg-pink) {
  background-color: #fee5d5;
}

.question-mark {
  background: url('src/assets/img/question-mark.png') no-repeat;
  cursor: pointer;
  display: inline-block;
  height: 22px;
  margin: 0 2px;
  vertical-align: middle;
  width: 19px;
}
</style>
