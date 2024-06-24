<script setup>
import { ref } from 'vue'

import { MoreFilled } from '@element-plus/icons-vue'
import { ClickOutside as vClickOutside, ElMessage } from 'element-plus'

import { $t } from 'src/boot/i18n'

import OtherButtons from 'src/components/pages/stat/ent/partials/OtherButtons.vue'
import Top10 from 'src/components/pages/stat/ent/partials/Top10.vue'

const props = defineProps({
  items: {},
})

const emits = defineEmits(['load', 'hidePopover', 'hidePopover2', 'openDialog'])

const buttonRef = ref()
const button2Ref = ref()

const save = () => {
  const name = "新規条件１"
  ElMessage({
    message: $t('$saveSearchCondition', { name }),
    duration: 3000,
    type: 'success',
  })
}

const hidePopover = () => {
  emits('hidePopover')
}

const hidePopover2 = () => {
  emits('hidePopover2')
}

const openDialog = () => {
  emits('openDialog')
}

const load = (index) => {
  emits('load', index)
}

const publish = () => {
  hidePopover2()
  ElMessage({
    message: $t('$copiedUrlToClipboard'),
    duration: 3000,
    type: 'success',
  })
}
</script>
<template>
  <div>
    <el-button-group size="small" class="button-group">
      <el-button size="small" @click="save()">{{ $t('$save') }}</el-button>
      <el-button size="small" ref="buttonRef" v-click-outside="hidePopover">{{ $t('$load') }}</el-button>
      <el-button size="small" ref="button2Ref" v-click-outside="hidePopover2" :icon="MoreFilled"/>
    </el-button-group>
    <Top10
      :items="props.items"
      :buttonRef="buttonRef"
      :popoverRef="popoverRef"
      @load="load"
      @openDialog="openDialog"
    ></Top10>
    <OtherButtons
      :button2Ref="button2Ref"
      :popover2Ref="popover2Ref"
      @publish="publish"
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
