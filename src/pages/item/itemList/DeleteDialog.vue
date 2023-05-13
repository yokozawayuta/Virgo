<template>
  <el-dialog
    v-model="isShow"
    :title="$t('$caution')"
    width="600px"
    :before-close="hideDialog"
  >
    <span>【</span>
    <span v-for="(item, index) in checkedName" :key="index">
      {{ item }}
      <!---->
      <span v-if="index != Object.keys(checked).length - 1">・</span>
    </span>
    <span>】</span>
    <span>{{ $t('$deleteItem') }}</span>
    <template #footer>
      <span class="dialog-footer">
        <el-button @click="hideDialog">Cancel</el-button>
        <el-button type="primary" @click="delItem">OK</el-button>
      </span>
    </template>
  </el-dialog>
</template>
<script>
import { defineComponent, ref, watch } from 'vue'

export default defineComponent({
  name: 'DeleteDialog',
  props: {
    showDialog: {
      default: false
    },
    checked: {
      default: []
    },
    checkedName: {
      default: []
    }
  },
  setup(props, { emit }) {
    const isShow = ref(props.showDialog)
    const delItem = () => {
      emit('delItem')
    }
    const hideDialog = () => {
      emit('hideDialog')
    }
    watch(
      () => props.showDialog,
      () => {
        isShow.value = !isShow.value
      }
    )
    return {
      isShow,
      delItem,
      hideDialog
    }
  }
})
</script>
<style scoped lang="scss"></style>
