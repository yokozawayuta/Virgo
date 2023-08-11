<template>
  <div id="dialog">
    <el-dialog-v2
      v-model="isShow"
      :title="$t('$caution')"
      :width="width"
      :before-close="hideDialog"
    >
      <span v-if="isAllDelete">
        <span>【</span>
        <span v-for="(item, index) in checkedName" :key="index">
          {{ item }}
          <!---->
          <span v-if="index != Object.keys(checked).length - 1">・</span>
        </span>
        <span>】</span>
        <span>{{ $t('$deleteCatalog') }}</span>
      </span>
      <span v-else>
        <span v-for="(item, index) in cannot_delete_item_count" :key="index">
          <span
            v-if="cannot_delete_item_count.length === 1"
            v-html="
              $t('$confirmDelete', {
                folder: checkedName[index],
                total: item * 1 + can_delete_item_count[index] * 1,
                can_delete: can_delete_item_count[index],
                cannot_delete: item
              })
            "
          ></span>
          <span v-else>
            <span
              v-if="item > 0"
              v-html="
                $t('$confirmDeleteShort', {
                  folder: checkedName[index],
                  total: item * 1 + can_delete_item_count[index] * 1,
                  can_delete: can_delete_item_count[index],
                  cannot_delete: item
                })
              "
            ></span>
            <span
              v-else
              v-html="
                $t('$confirmDeleteOK', {
                  folder: checkedName[index]
                })
              "
            ></span>
          </span>
        </span>
        <span>
          <br />
          <span
            v-if="checkedName.length === 1"
            v-html="$t('$confirmDelete2')"
          ></span>
          <span v-else v-html="$t('$confirmDelete3')"></span>
        </span>
      </span>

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
    </el-dialog-v2>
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
      isShow: inject('showDialog'),
      width: '475px',
      can_delete_item_count: inject('can_delete_item_count'),
      cannot_delete_item_count: inject('cannot_delete_item_count'),
      isAllDelete: inject('isAllDelete')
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
            ElMessage.success($t('$deleteCatalogComplete'))
            state.refresh = true
          } else {
            ElMessage.error($t('$deleteCatalogFailed'))
          }
          hideDialog()
        })
        .catch((res) => {
          errorHandler(res)
        })
    }

    const errorHandler = (res) => {
      if (!res) {
        ElMessage.error($t('$catchError'))
      }
    }
    const hideDialog = () => {
      state.isShow = !state.isShow
      state.cannot_delete_item_count = []
      state.can_delete_item_count = []
      state.isAllDelete = false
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
