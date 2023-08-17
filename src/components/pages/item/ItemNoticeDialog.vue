<template>
  <div id="dialog">
    <el-dialog-v2
      v-model="isShow"
      :title="$t('$caution')"
      width="600px"
      :before-close="hideDialog"
      modal-class="nint-dialog"
      @keyup.enter="setNoticeItems"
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
        <span class="">
          <el-button class="q-mr-md" @click="hideDialog" style="width: 120px">
            {{ $t('$cancel') }}
          </el-button>
          <el-button
            class="q-ml-md"
            type="primary"
            @click="setNoticeItems"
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
import { defineComponent, ref, inject, reactive, toRefs } from 'vue'
import { useRoute } from 'vue-router'

import { ElMessage } from 'element-plus'

import { noticeItems } from 'src/api/item.js'
import { $t } from 'src/boot/i18n'

export default defineComponent({
  name: 'DeleteDialog',
  injects: [
    'showDialog',
    'checkedName',
    'uniqueItemCodes',
    'selectedCatalogId'
  ],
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
          //
        })
      hideDialog()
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
<style scoped lang="scss"></style>
