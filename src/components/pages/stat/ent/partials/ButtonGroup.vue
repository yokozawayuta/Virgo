<script setup>
import { ref } from 'vue'

import { MoreFilled } from '@element-plus/icons-vue'

import { $t } from 'src/boot/i18n'
import { generateName } from 'src/util/saveLoadResetCondition'

import OtherButtons from 'src/components/pages/stat/ent/partials/OtherButtons.vue'
import Top10 from 'src/components/pages/stat/ent/partials/Top10.vue'


const props = defineProps({
  items: {},
})

const emits = defineEmits([
  'saveCondition',
  'loadSaveData',
  'hidePopover',
  'hidePopover2',
  'openDialog',
  'publishSharedUrl'
])

const buttonRef = ref()
const button2Ref = ref()

const saveCondition = () => {
  const name = createName()
  emits('saveCondition', name)
}

const createName = () => {
  // TODO: 名前の生成
  const name = generateName(props.items, null)
  return name
}

const openDialog = () => {
  emits('openDialog')
}

const loadSaveData = (index) => {
  emits('loadSaveData', index)
}

const publishSharedUrl = () => {
  emits('publishSharedUrl')
}
</script>
<template>
  <div>
    <el-button-group size="small" class="button-group">
      <el-button size="small" @click="saveCondition()">{{ $t('$save') }}</el-button>
      <el-button size="small" ref="buttonRef">{{ $t('$load') }}</el-button>
      <el-button size="small" ref="button2Ref" :icon="MoreFilled"/>
    </el-button-group>
    <Top10
      :items="props.items"
      :buttonRef="buttonRef"
      @loadSaveData="loadSaveData"
      @openDialog="openDialog"
    ></Top10>
    <OtherButtons
      :button2Ref="button2Ref"
      :popover2Ref="popover2Ref"
      @publishSharedUrl="publishSharedUrl"
    >
    </OtherButtons>
  </div>
</template>
<style scoped lang="scss">
:deep(.el-button--small) {
  border-radius: calc(var(--el-border-radius-base) - 1px)!important;
  color: #333;
  font-size: 12px!important;
  height: var(--el-button-size)!important;

  --el-button-size: 24px!important;

  padding: 7px 6px 5px!important;
}

:deep(.el-popper.is-light.el-popover){
  width: auto!important;
}

.button-group {
  display: flex;
  justify-content: flex-end;
  width: 102px;
}

.fade-in-linear {
  transition: opacity 0.1s ease;
}
</style>
