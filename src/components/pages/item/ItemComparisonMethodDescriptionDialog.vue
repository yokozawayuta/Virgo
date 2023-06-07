<template>
  <el-dialog
    v-model="isShow"
    :title="$t('$wayOfCompareItems')"
    width="600px"
    :before-close="hideDialog"
  >
    <span>{{ $t('$shop_compare_item1') }}</span>
    <br />
    <span>{{ $t('$shop_compare_item2') }}</span>
    <br />
    <span>{{ $t('$shop_compare_item3') }}</span>
    <br />
    <span class="red">
      {{ $t('$shop_compare_item4') }}
    </span>
    <template #footer>
      <span class="dialog-footer">
        <el-button type="primary" @click="hideDialog">
          {{ $t('$confirm2') }}
        </el-button>
      </span>
    </template>
  </el-dialog>
</template>
<script>
import { defineComponent, ref, inject } from 'vue'

export default defineComponent({
  name: 'DescriptionDialog',
  props: {
    checked: {
      default: []
    },
    checkedName: {
      default: []
    }
  },
  setup(_, { emit }) {
    const isShow = ref(inject('showDialog2'))
    const hideDialog = () => {
      isShow.value = false
    }
    return {
      isShow,
      hideDialog
    }
  }
})
</script>
<style scoped lang="scss"></style>
