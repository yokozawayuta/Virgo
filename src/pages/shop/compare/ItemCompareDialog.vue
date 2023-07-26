<template>
  <el-dialog
    title="商品比較方法"
    class="compare-dialog"
    @keyup.enter="callback"
    v-bind="$attrs"
    :show-close="false"
  >
    <p>{{ $t('$shop_compare_item1') }}</p>
    <p>{{ $t('$shop_compare_item2') }}</p>
    <p>{{ $t('$shop_compare_item3') }}</p>
    <p class="red">{{ $t('$shop_compare_item4') }}</p>
    <p class="center">
      <el-button @click="callback" class="popu-button" :plain="true">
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
<style lang="scss" scoped></style>
