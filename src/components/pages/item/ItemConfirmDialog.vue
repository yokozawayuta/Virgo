<template>
  <el-dialog
    v-model="isShow"
    :title="$t('$confirm')"
    width="600px"
    :before-close="hideDialog"
  >
    <span>{{ $t('$confirmMove') }}</span>
    <template #footer>
      <span class="dialog-footer">
        <el-button @click="hideDialog">Cancel</el-button>
        <el-button type="primary" @click="moveItem">OK</el-button>
      </span>
    </template>
  </el-dialog>
</template>
<script>
import { defineComponent, ref, inject } from 'vue'

export default defineComponent({
  name: 'ConfirmDialog',
  props: {
    checked: {
      default: []
    },
    checkedName: {
      default: []
    }
  },
  setup(_, { emit }) {
    const isShow = ref(inject('showDialog3'))
    const moveItem = () => {
      emit('moveItem')
    }
    const hideDialog = () => {
      isShow.value = false
    }
    return {
      isShow,
      moveItem,
      hideDialog
    }
  }
})
</script>
<style scoped lang="scss"></style>
