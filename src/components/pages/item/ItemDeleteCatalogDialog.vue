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
    <span>{{ $t('$deleteCatalog') }}</span>
    <template #footer>
      <span class="dialog-footer">
        <el-button @click="hideDialog">Cancel</el-button>
        <el-button type="primary" @click="delCatalog">OK</el-button>
      </span>
    </template>
  </el-dialog>
</template>
<script>
import { defineComponent, inject, reactive, toRefs } from 'vue'
import { useRoute } from 'vue-router'

import { ElMessage } from 'element-plus'

import { deleteCatalog, RESPONSE_CODE_SUCCESS } from 'src/api/item.js'
import { $t } from 'src/boot/i18n'

export default defineComponent({
  name: 'DeleteDialog',
  props: {
    checked: {
      default: []
    },
    checkedName: {
      default: []
    }
  },
  injects: ['showDialog', 'refresh'],
  emits: ['reset'],
  setup(prop, { emit }) {
    const route = useRoute()
    const state = reactive({
      market: route.query?.Cpage || 'rakuten',
      refresh: inject('refresh'),
      isShow: inject('showDialog')
    })
    const delCatalog = () => {
      const checkedArray = []
      for (const item of prop.checked) {
        checkedArray.push(item)
      }
      const delParams = {
        market: state.market,
        catalog_ids: checkedArray,
        is_force: 1
      }
      deleteCatalog(delParams)
        .then((res) => {
          if (res.data.code === RESPONSE_CODE_SUCCESS) {
            state.refresh = true
            ElMessage.success($t('$deleteCatalogComplete'))
          } else {
            ElMessage.error($t('$deleteCatalogFailed'))
          }
        })
        .catch((res) => {
          errorHandler(res)
        })
      hideDialog()
    }
    const errorHandler = (res) => {
      if (!res) {
        ElMessage.error($t('$catchError'))
      }
    }
    const hideDialog = () => {
      state.isShow = !state.isShow
      emit('reset')
    }
    return {
      delCatalog,
      hideDialog,
      ...toRefs(state)
    }
  }
})
</script>
