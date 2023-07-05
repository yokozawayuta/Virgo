<template>
  <div id="dialog">
    <el-dialog
      v-model="isShow"
      :title="$t('$caution')"
      width="360px"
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
        <span class="dialog-footer orange">
          <el-button
            class="q-mr-md"
            @click="hideDialog"
            style="color: black; width: 120px"
          >
            Cancel
          </el-button>
          <el-button
            class="q-ml-md"
            type="primary"
            @click="delCatalog"
            style="color: black; width: 120px"
          >
            OK
          </el-button>
        </span>
      </template>
    </el-dialog>
  </div>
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
        is_force: 0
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
