<template>
  <div id="dialog">
    <el-dialog-v2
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
        <span class="dialog-footer orange">
          <el-button
            type="primary"
            @click="hideDialog"
            style="color: black; width: 120px"
          >
            {{ $t('$confirm2') }}
          </el-button>
        </span>
      </template>
    </el-dialog-v2>
  </div>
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
    background: #1062cb;
    color: white;
    display: flex;
    font-size: 16px;
    font-weight: 700;
    height: 40px;
    margin-right: 0;
    padding: 8px 8px 8px 16px;
  }

  :deep(.el-dialog__footer) {
    display: flex;
    justify-content: center;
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
