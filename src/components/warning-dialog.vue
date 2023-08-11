<template>
  <el-dialog-v2
    v-model="showDialog"
    style="width: 360px"
    :title="title"
    top="30vh"
    :append-to-body="true"
    modal-class="n-dialog-warning"
    :modal="false"
    v-bind="$attrs"
  >
    <div class="dialog-text">{{ message }}</div>
    <template #footer>
      <div class="dialog-footer b-flex b-justify-center">
        <el-button>{{ $t('$confirm') }}</el-button>
      </div>
    </template>
  </el-dialog-v2>
</template>
<script>
import { reactive, toRefs } from 'vue'

import { $t } from 'src/boot/i18n'

export default {
  props: {
    title: {
      type: String,
      default: $t('$warning')
    },
    message: {
      type: String,
      default: ''
    }
  },
  setup() {
    const state = reactive({
      showDialog: false
    })
    function openDialog() {
      state.showDialog = true
    }
    function closeDialog() {
      state.showDialog = true
    }
    return {
      ...toRefs(state),
      openDialog,
      closeDialog
    }
  }
}
</script>
