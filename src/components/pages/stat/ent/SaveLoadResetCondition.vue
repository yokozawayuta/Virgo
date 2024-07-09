<script setup>
import { ref, computed, watch } from 'vue'
import { useRoute } from 'vue-router'

import { ElMessage } from 'element-plus'

import { $t } from 'src/boot/i18n'
import {
  publishSharedUrlUtil,
  getSaveDataFromSharedUrlUtil,
  getLatestCreatedAt,
  isNewSaveData,
  mergeData,
  mergeDataWithNoOverwrite,
} from 'src/util/'

import ButtonGroup from 'src/components/pages/stat/ent/partials/ButtonGroup.vue'
import SavedDialog from 'src/components/pages/stat/ent/partials/SavedDialog.vue'

const props = defineProps({
  condition: {},
  saveDatas: {},
  breadCrumb: {},
})

const emits = defineEmits([
  'saveCondition',
  'updateCondition',
  'updateSaveData',
  'deleteSaveData',
  'loadSaveData',
])

const route = useRoute()

const showDialogRef =ref(false)

const count = computed(()=>{
  return props.saveDatas.length
})

// ButtonGroup からの emit
const openDialog = () => {
  showDialogRef.value = true
}

// ButtonGroup からの emit
const publishSharedUrl = async () => {
  try {
    const text = publishSharedUrlUtil(props.saveDatas, props.condition.market)
    await navigator.clipboard.writeText(text);
    ElMessage({
      message: $t('$copiedUrlToClipboard'),
      duration: 3000,
      type: 'success',
    })
  } catch (e) {
    ElMessage({
      message: $t('$failedToCopyUrl'),
      duration: 3000,
      type: 'error',
    })
  }
}

// ButtonGroup からの emit
const saveCondition = (name, description) => {
  const MAX = 50
  if( count.value < MAX) {
    emits('saveCondition', name, description)
    ElMessage({
      message: $t('$saveSearchCondition', { name }),
      duration: 3000,
      type: 'success',
    })
  } else {
    ElMessage({
      message: $t('$exceededLimit', { MAX }),
      duration: 3000,
      type: 'error',
    })
  }
}

// ButtonGroup, SaveDialog からの emit
const loadSaveData = (index) => {
  emits('loadSaveData', index)
  if (showDialogRef.value) {
    showDialogRef.value = false
  }
}

// SaveDialog からの emit
const closeDialog = () => {
  showDialogRef.value = false
}

// SaveDialog からの emit
const updateSaveData = (newData) => {
  emits('updateSaveData', newData)
}

// SaveDialog からの emit
const deleteData = (index) => {
  emits('deleteSaveData', index)
}

// URLから復帰する
const handleSaveData = async () => {
  if (route.query.saveData) {
    try {
      const newDatas = await getSaveDataFromSharedUrlUtil(route.query.saveData)
      const tempData = getLatestCreatedAt(props.saveDatas)
      const createdAt = tempData || '1970-01-01'
      const isNew = isNewSaveData(newDatas[0]?.createdAt, createdAt)
      let merged
      if (isNew) {
        merged = mergeData(newDatas, props.saveDatas)
      } else {
        merged = mergeDataWithNoOverwrite(newDatas, props.saveDatas)
      }
      updateSaveData(merged)
      ElMessage({
        message: $t('$loadSearchConditionFromUrl'),
        duration: 3000,
        type: 'success',
      })
    } catch (e) {
      ElMessage({
        message: $t('$failToLoadSearchConditionFromUrl'),
        duration: 3000,
        type: 'error',
      })
    }
  }
}

// life cycle
const done = ref(false)
watch(
  () => props.saveDatas,
  () => {
    if (!done.value) {
      handleSaveData()
      done.value = true
    }
  },
  { immediate: true }
)
</script>
<template>
  <ButtonGroup
    :items="props.saveDatas"
    :condition="props.condition"
    :breadCrumb="props.breadCrumb"
    @saveCondition="saveCondition"
    @loadSaveData="loadSaveData"
    @openDialog="openDialog"
    @publishSharedUrl="publishSharedUrl"
  ></ButtonGroup>
  <SavedDialog
    @deleteData="deleteData"
    @closeDialog="closeDialog"
    @updateSaveData="updateSaveData"
    @loadSaveData="loadSaveData"
    :items="props.saveDatas"
    :showDialogRef="showDialogRef"
  ></SavedDialog>
</template>
