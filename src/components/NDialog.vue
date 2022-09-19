<template>
  <div id="dialog">
    <el-dialog v-bind="$attrs">
      <template v-for="(index, name) in $slots" v-slot:[name]>
        <slot :name="name"></slot>
      </template>
    </el-dialog>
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
    border: 2px solid #999999;
  }

  :deep(.el-dialog__body) {
    z-index: 999;
    padding-left: 20px;
    padding-right: 20px;
    padding-bottom: 20px;
    padding-top: 20px;
  }
  :deep(.el-dialog__header) {
    height: 40px;
    padding: 8px 8px 8px 16px;
    background: #1062cb;
    margin-right: 0;
    color: white;
    font-size: 16px;
    font-weight: 700;
    display: flex;
  }
  :deep(.el-dialog__footer) {
    padding-top:0px;
  }
  :deep(.el-dialog__title) {
    font-size: 16px;
    font-weight: 700;
    color: white;
  }
  :deep(.el-dialog__headerbtn .el-dialog__close) {
    top: -13px;
    color: white;
  }
}
</style>
