<template>
  <el-dialog
    v-model="isShow"
    :title="$t('$caution')"
    width="600px"
    :before-close="hideDialog"
  >
    <span>【</span>
    <span v-for="(item, index) in checkedName" :key="index">
      {{ trim(item) }}
      <!---->
      <span v-if="index != Object.keys(checkedName).length - 1">・</span>
    </span>
    <span>】</span>
    <span>{{ $t('$confirmNoticeItem') }}</span>
    <template #footer>
      <span class="dialog-footer">
        <el-button @click="hideDialog">Cancel</el-button>
        <el-button type="primary" @click="setNoticeItems">OK</el-button>
      </span>
    </template>
  </el-dialog>
</template>
<script>
import { defineComponent, ref, inject, reactive, toRefs } from 'vue'
import { ElMessage } from 'element-plus'
import { useRoute } from 'vue-router'
import { $t } from 'src/boot/i18n'
import { noticeItems } from 'src/api/item.js'

export default defineComponent({
  name: 'DeleteDialog',
  injects: ['showDialog', 'refresh', 'checkedName'],
  emits: ['noticeItem'],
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
          ElMessage.success(res.data.data.success + $t('$itemTrackSuccess'))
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
