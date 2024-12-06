<template>
  <el-dialog-v2
    :title="$t('$wayOfCompareItems')"
    @keyup.enter="callback"
    modal-class="nint-dialog"
    v-bind="$attrs"
    :modal="false"
    width="500px"
    :show-close="true"
  >
    <p>{{ $t('$shop_compare_item1') }}</p>
    <p>{{ $t('$shop_compare_item2') }}</p>
    <p>{{ $t('$shop_compare_item3') }}</p>
    <p class="red">{{ $t('$shop_compare_item4') }}</p>
    <template #footer>
      <el-button @click="callback" class="active" :plain="true">
        {{ $t('$confirm') }}
      </el-button>
    </template>
  </el-dialog-v2>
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
