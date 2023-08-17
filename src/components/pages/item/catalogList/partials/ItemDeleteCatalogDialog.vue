<template>
  <div id="dialog">
    <el-dialog-v2
      v-model="isShow"
      :title="$t('$caution')"
      width="400px"
      :before-close="hideDialog"
      modal-class="nint-dialog delete-notice-item"
      @keyup.enter="delCatalog"
    >
      <div v-for="(item, index) in checked" :key="item.catalog_title">
        <p>
          {{
            $t('$deleteNoticeItem', {
              value: checkedName[index]
            })
          }}
          <span class="add-text">
            {{
              itemList[index].can_delete_item_count * 1 +
              itemList[index].cannot_delete_item_count
            }}
          </span>
          {{ $t('$deleteNoticeItem5') }}
        </p>
        <p v-if="itemList[index].cannot_delete_item_count > 0">
          <span class="add-text">
            {{ itemList[index].cannot_delete_item_count }}
          </span>
          {{ $t('$deleteNoticeItem1') }}
        </p>
        <p>
          <span class="add-text">
            {{ itemList[index].can_delete_item_count }}
          </span>
          {{ $t('$deleteNoticeItem2') }}
        </p>
        <p v-if="itemList[index].can_delete_catalog">
          {{ $t('$deleteNoticeItem3') }}
        </p>
        <p v-else>{{ $t('$deleteNoticeItem4') }}</p>
      </div>
      <template #footer>
        <span class="">
          <el-button class="q-mr-md" @click="hideDialog" style="width: 120px">
            {{ $t('$cancel') }}
          </el-button>
          <el-button
            class="q-ml-md"
            type="primary"
            @click="delCatalog"
            style="width: 120px"
          >
            {{ $t('$confirm') }}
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
    },
    itemList: {
      default: []
    }
  },
  injects: ['showDialog', 'refresh'],
  emits: ['reset'],
  setup(prop, { emit }) {
    console.log(prop.itemList)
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
:deep(.delete-notice-item .el-dialog__body p) {
  margin: 0px;
}
</style>
