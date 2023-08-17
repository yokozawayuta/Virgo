<template>
  <div id="dialog">
    <el-dialog-v2
      v-model="isShow"
      :title="$t('$confirm')"
      width="400px"
      :before-close="hideDialog"
      modal-class="nint-dialog"
      @keyup.enter="moveItem"
    >
      <span>{{ $t('$confirmMove') }}</span>
      <template #footer>
        <span class="">
          <el-button @click="hideDialog">
            {{ $t('$cancel') }}
          </el-button>
          <el-button class="active" @click="moveItem">
            {{ $t('$confirm') }}
          </el-button>
        </span>
      </template>
    </el-dialog-v2>
  </div>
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
