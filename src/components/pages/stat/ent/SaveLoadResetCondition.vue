<script setup>
import { ref } from 'vue'

import { ElMessage } from 'element-plus'

import { $t } from 'src/boot/i18n'

import ButtonGroup from 'src/components/pages/stat/ent/partials/ButtonGroup.vue'
import SavedDialog from 'src/components/pages/stat/ent/partials/SavedDialog.vue'


defineProps({
  condition: {},
  saveDatas: {}
})

const emits = defineEmits([
  'saveCondition',
  'updateCondition',
  'updateSaveData',
  'deleteSaveData',
  'loadSaveData',
  'publishSharedUrl'
])

const showDialogRef =ref(false)

const openDialog = () => {
  showDialogRef.value = true
}

const closeDialog = () => {
  showDialogRef.value = false
}

const updateSaveData = (newData) => {
  emits('updateSaveData', newData)
}

const deleteData = (index) => {
  emits('deleteSaveData', index)
}

const saveCondition = (name) => {
  emits('saveCondition', name)
  ElMessage({
    message: $t('$saveSearchCondition', { name }),
    duration: 3000,
    type: 'success',
  })
}

const loadSaveData = (index) => {
  emits('loadSaveData', index)
  if (showDialogRef.value) {
    showDialogRef.value = false
  }
}

const publishSharedUrl = () => {
  emits('publishSharedUrl')
  ElMessage({
    message: $t('$copiedUrlToClipboard'),
    duration: 3000,
    type: 'success',
  })
}

</script>
<template>
  <ButtonGroup
    :items="saveDatas"
    @saveCondition="saveCondition"
    @loadSaveData="loadSaveData"
    @openDialog="openDialog"
    @publishSharedUrl="publishSharedUrl"
  ></ButtonGroup>
  <SavedDialog
    @deleteData="deleteData"
    @closeDialog="closeDialog"
    @updateSaveData="updateSaveData"
    :items="saveDatas"
    :showDialogRef="showDialogRef"
  ></SavedDialog>
</template>
