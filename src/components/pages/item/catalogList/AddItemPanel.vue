<template>
  <ConditionFrame :title="$t('$trackItem')">
    <el-row :gutter="0">
      <el-col :span="24">
        <el-form class="form" label-position="right">
          <el-form-item :label="$t('$noticeToFolder')">
            <NSelect
              v-model="state.catalogId"
              :dataList="state.catalogList"
              class="category-selector"
            />
          </el-form-item>
        </el-form>
      </el-col>
    </el-row>
    <el-row :gutter="0" class="btn-wrapper">
      <el-col :span="24">
        <ItemNoticeByUrlInCatalogList
          :title="$t('$inputUrl')"
          :market="market"
          :catalogId="state.catalogId"
          :catalogTitle="catalogTitle"
        />
      </el-col>
    </el-row>
  </ConditionFrame>
</template>

<script setup>
import { reactive, onMounted, computed, watch, inject } from 'vue'

import { ElMessage } from 'element-plus'

import { getCatalogs, RESPONSE_CODE_SUCCESS } from '@/api/item.js'
import { $t } from '@/boot/i18n'
import ConditionFrame from '@/components/ConditionFrame.vue'
import NSelect from '@/components/form/NSelect.vue'
import ItemNoticeByUrlInCatalogList from '@/components/pages/item/catalogList/partials/ItemNoticeByUrlInCatalogList.vue'
// Props
const props = defineProps({
  market: {
    type: String,
    default: 'rakuten',
    validator: (value) => ['rakuten', 'yahoo', 'amazon'].includes(value)
  }
})

// State
const state = reactive({
  catalogId: '',
  catalogList: [],
  refresh: inject('refresh')
})

// Methods
const refreshCatalogList = async (selectedCatalogId = null) => {
  try {
    const res = await getCatalogs({ market: props.market })
    if (res.data.code === RESPONSE_CODE_SUCCESS) {
      const resData = res.data.data
      state.catalogList = resData.list.map((item) => ({
        value: item.catalog_id,
        label: item.catalog_title
      }))

      if (selectedCatalogId) {
        state.catalogId = selectedCatalogId
      } else if (state.catalogList.length > 0) {
        state.catalogId = state.catalogList[0].value
      }
    }
  } catch (e) {
    ElMessage.error($t('$msg_failed_get_folder_list'))
  }
}

const catalogTitle = computed(() => {
  const found = state.catalogList.find((item) => item.value === state.catalogId)
  return found ? found.label : ''
})

onMounted(() => {
  refreshCatalogList()
})

watch(
  () => state.refresh,
  (newVal) => {
    if (newVal) {
      refreshCatalogList()
    }
  }
)
</script>

<style lang="scss" scoped>
:deep(.el-form-item__label) {
  color: #000;
  display: inline-block;
  font-weight: bold;
  margin-right: 5px;
  padding-right: 0;
  width: 100px;
}

.category-selector {
  min-width: 200px;
}
</style>
