<template>
  <div id="dialog">
    <el-dialog
      v-model="isShow"
      :title="$t('$caution')"
      width="600px"
      :before-close="hideDialog"
    >
      <span v-if="checkedName.length == 1">
        <span v-for="(item, index) in checkedName" :key="index">
          {{ trim(item) }}
          <span v-if="index != Object.keys(checkedName).length - 1">・</span>
        </span>
      </span>
      <span v-else>{{ checkedName.length }}{{ $t('$item') }}</span>
      <span>{{ $t('$confirmNoticeItem') }}</span>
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
            @click="setNoticeItems"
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
import { defineComponent, ref, inject, reactive, toRefs } from 'vue'
import { useRoute } from 'vue-router'

import { ElMessage } from 'element-plus'

import { noticeItems } from 'src/api/item.js'
import { $t } from 'src/boot/i18n'

export default defineComponent({
  name: 'DeleteDialog',
  injects: ['showDialog', 'refresh', 'checkedName'],
  setup(_, { emit }) {
    const route = useRoute()
    const isShow = ref(inject('showDialog'))
    const state = reactive({
      market: route?.query.Cpage || 'rakuten',
      checkedName: inject('checkedName'),
      uniqueItemCodes: inject('uniqueItemCodes'),
      selectedCatalogId: inject('selectedCatalogId')
    })
    const setNoticeItems = () => {
      const params = {
        market: state.market,
        unique_item_codes: state.uniqueItemCodes,
        catalog_id: String(state.selectedCatalogId)
      }
      noticeItems(params)
        .then((res) => {
          if (res.data.data.success > 0) {
            ElMessage.success(res.data.data.success + $t('$itemTrackSuccess'))
          } else {
            ElMessage.warning($t('$itemTrackAlreadyInFolder'))
          }
          clearAllCheckbox()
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
      isShow.value = false
    }
    const trim = (string) => {
      if (string?.length > 50) {
        const trimmed = string.slice(0, 50) + '...'
        return trimmed
      } else {
        return string
      }
    }
    const clearAllCheckbox = () => {
      state.uniqueItemCodes = []
      state.checkedName = []
      const el = document.getElementsByClassName('each-check')
      for (const element of el) {
        element.checked = false
      }
      const el2 = document.getElementsByClassName('all-check')
      for (const element2 of el2) {
        element2.checked = false
      }
    }
    return {
      trim,
      isShow,
      setNoticeItems,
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
