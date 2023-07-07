<template>
  <el-dialog
    title="商品比較方法"
    class="compare-dialog"
    v-bind="$attrs"
    :show-close="false"
  >
    <p>{{ $t('$shop_compare_item1') }}</p>
    <p>{{ $t('$shop_compare_item2') }}</p>
    <p>{{ $t('$shop_compare_item3') }}</p>
    <p class="red">{{ $t('$shop_compare_item4') }}</p>
    <p class="center">
      <el-button @click="callback" class="popu-button">
        {{ $t('$confirm2') }}
      </el-button>
    </p>
  </el-dialog>
</template>
<script>
export default {
  name: 'ItemCompareDialog',
  setup(prop, { emit }) {
    function callback() {
      emit('callback')
    }
    return {
      callback
    }
  }
}
</script>
<style lang="scss" scoped>
:deep(.el-dialog) {
  display: flex;
  flex-direction: column;
  margin: 0 !important;
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  max-height: calc(100% - 30px);
  max-width: calc(100% - 30px);
}
:deep(.el-dialog .el-dialog__body) {
  flex: 1;
  overflow: auto;
}
</style>
