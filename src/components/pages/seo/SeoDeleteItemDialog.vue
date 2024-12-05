<template>
  <div id="dialog">
    <el-dialog-v2
      v-model="isShow"
      :title="$t('$caution')"
      width="400px"
      :before-close="hideDialog"
      modal-class="nint-dialog delete-notice-item"
      @keyup.enter="delItem"
    >
      <div>
        <p>
          <span class="add-text">
            {{ deleteItemCount }}
          </span>
          {{ title }}
        </p>
      </div>
      <template #footer>
        <span class="">
          <el-button class="" @click="hideDialog">
            {{ $t('$cancel') }}
          </el-button>
          <el-button class="warning" @click="delItem">
            {{ $t('$confirm') }}
          </el-button>
        </span>
      </template>
    </el-dialog-v2>
  </div>
</template>
<script>
import { defineComponent, reactive, toRefs } from 'vue'

import { debounce } from 'lodash'

export default defineComponent({
  name: 'SeoDeleteItemDialog',
  props: {
    checked: {
      type: Array,
      required: true,
    },
    deleteItem:{
      type: Function,
      required: true
    }
  },
  emits: ['deleteItem'],
  setup(prop, { emit }) {
    const state = reactive({
      isShow: false,
      title:'',
      width: '475px',
      deleteItemCount: 0,
    })
    const openDialog = (title) => {
      state.deleteItemCount=prop.checked.length
      state.title =title
      state.isShow = true
      }
    const delItem = debounce(() => {
      emit('deleteItem')
      hideDialog()
    })
    const hideDialog = () => {
      state.isShow = false
    }
    return {
      delItem,
      openDialog,
      hideDialog,
      ...toRefs(state)
    }
  }
})
</script>
