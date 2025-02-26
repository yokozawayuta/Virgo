<script setup>
import { ref, computed } from 'vue'

import { ElMessage } from 'element-plus'

import { $t } from 'src/boot/i18n'
import {
  publishSharedUrlUtil
} from 'src/util/'

import ButtonGroup from 'src/components/pages/item/searchItem/partials/ButtonGroup.vue'
import SavedDialog from 'src/components/pages/item/searchItem/partials/SavedDialog.vue'

import store from '@/store/index.js'

const props = defineProps({
  params: {},
  saveDatas: {},
  categoryTitles: null,
})

const emits = defineEmits([
  'deleteSaveData',
  'saveCondition',
  'updateCondition',
  'updateSaveData',
  'loadSaveData'
])

const showDialogRef =ref(false)

const count = computed(() => {
  return props.saveDatas.length
})

// ButtonGroup からの emit
const saveCondition = (name, description, categoryName) => {
  const MAX = 50
  if( count.value < MAX) {
    emits('saveCondition', name, description, categoryName)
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

// ButtonGroup からの emit
const publishSharedUrl = async () => {
  try {
    const text = publishSharedUrlUtil(props.saveDatas, props.params.market, '/v/item/search')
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

// SaveDialog からの emit
const deleteData = (index) => {
  emits('deleteSaveData', index)
}

// SaveDialog からの emit
const closeDialog = () => {
  showDialogRef.value = false
}

// SaveDialog からの emit
const updateSaveData = (newData) => {
  emits('updateSaveData', newData)
}

// ButtonGroup, SaveDialog からの emit
const loadSaveData = (index) => {
  emits('loadSaveData', index)
  if (showDialogRef.value) {
    showDialogRef.value = false
  }
}

// ButtonGroup からの emit
const openDialog = () => {
  showDialogRef.value = true
  store.dispatch('item/setRenameCondition', [])
}

</script>

<template>
  <div>
    <ButtonGroup
      :params="props.params"
      :items="props.saveDatas"
      :categoryTitles="props.categoryTitles"
      @saveCondition="saveCondition"
      @loadSaveData="loadSaveData"
      @openDialog="openDialog"
      @publishSharedUrl="publishSharedUrl"
    />
    <SavedDialog
      :items="props.saveDatas"
      :showDialogRef="showDialogRef"
      @deleteData="deleteData"
      @closeDialog="closeDialog"
      @updateSaveData="updateSaveData"
      @loadSaveData="loadSaveData"
    />
  </div>
</template>
