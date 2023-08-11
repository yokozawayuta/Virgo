<template>
  <div id="dialog">
    <el-dialog-v2 v-bind="$attrs">
      <template v-for="(index, name) in $slots" v-slot:[name]>
        <slot :name="name"></slot>
      </template>
    </el-dialog-v2>
  </div>
</template>
<script>
export default {
  name: 'NDialog'
}
</script>
<style scoped lang="scss">
#dialog {
  :deep(.el-dialog) {
    border: 2px solid #999;
  }

  :deep(.el-dialog__body) {
    padding: 20px;
    z-index: 999;
  }

  :deep(.el-dialog__header) {
    background-image: linear-gradient(
      to right bottom,
      rgba(15, 96, 196, 0.8) 0%,
      rgba(13, 84, 172, 0.8) 100%
    );
    color: white;
    display: flex;
    font-size: 16px;
    font-weight: 700;
    height: 40px;
    justify-content: center;
    margin-right: 0;
    padding: 8px 8px 8px 16px;
  }

  :deep(.el-dialog__footer) {
    padding-top: 0;
  }

  :deep(.el-dialog__title) {
    color: white;
    font-size: 16px;
    font-weight: 700;
  }

  :deep(.el-dialog__headerbtn .el-dialog__close) {
    color: white;
    top: -13px;
  }
}
</style>
