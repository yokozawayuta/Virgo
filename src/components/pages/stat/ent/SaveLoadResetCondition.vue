<script setup>
import { ref, computed } from 'vue'

import { ElMessage } from 'element-plus'

import { $t } from 'src/boot/i18n'

import ButtonGroup from 'src/components/pages/stat/ent/partials/ButtonGroup.vue'
import SavedDialog from 'src/components/pages/stat/ent/partials/SavedDialog.vue'


const props = defineProps({
  condition: {},
  saveDatas: {},
  breadCrumb: {}
})

const emits = defineEmits([
  'saveCondition',
  'updateCondition',
  'updateSaveData',
  'deleteSaveData',
  'loadSaveData',
  'publishSharedUrl'
])

const MAX = 50

const showDialogRef =ref(false)

const count = computed(()=>{
  return props.saveDatas.length
})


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

const saveCondition = (name, description) => {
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
    :items="props.saveDatas"
    :showDialogRef="showDialogRef"
  ></SavedDialog>
</template>
