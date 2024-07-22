<script setup>
import { ref } from 'vue'

import { MoreFilled } from '@element-plus/icons-vue'

import { $t } from 'src/boot/i18n'
import {
  generateName,
  createDescription,
} from 'src/util/'

import OtherButtons from 'src/components/pages/stat/ent/partials/OtherButtons.vue'
import Top10 from 'src/components/pages/stat/ent/partials/Top10.vue'

const props = defineProps({
  condition: {},
  items: {},
  breadCrumb: {}
})

const emits = defineEmits([
  'saveCondition',
  'loadSaveData',
  'hidePopover',
  'hidePopover2',
  'openDialog',
  'publishSharedUrl',
])

const buttonRef = ref()
const button2Ref = ref()


/**
 * 条件を保存する
 * @returns {void}
 */
const saveCondition = () => {
  const name = createName()
  const [description, categoryName] = createDescription(props.condition, props.breadCrumb)
  emits('saveCondition', name, description, categoryName)
}


/**
 * 名前を生成する
 * @returns {string} 生成された名前。
 */
const createName = () => {
  const name = generateName(props.items, null)
  return name
}


/**
 * ダイアログを開く。Top10 からの emit
 * @emits openDialog()
 */
const openDialog = () => {
  emits('openDialog')
}


/**
 * セーブデータをロードします。Top10 からの emit
 * @param {number} index
 * @emits loadSaveData(index)
 */
const loadSaveData = (index) => {
  emits('loadSaveData', index)
}


/**
 * 共有URLを公開する。OtherButton からの emit
 * @emits publishSharedUrl()
 */
const publishSharedUrl = () => {
  emits('publishSharedUrl')
}

</script>
<template>
  <div>
    <el-button-group
      size="small"
      class="button-group"
    >
      <el-button
        size="small"
        @click="saveCondition()"
      >
        {{ $t('$save') }}
      </el-button>
      <el-button
        size="small"
        ref="buttonRef"
      >
        {{ $t('$load') }}
      </el-button>
      <el-button
        size="small"
        ref="button2Ref"
        :icon="MoreFilled"
      />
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
  font-size: inherit!important;
  height: var(--el-button-size)!important;

  --el-button-size: inherit!important;

  padding: 7px 10px 6px!important;
}

@media (width >= 1px) and (width <= 1600px) {
  :deep(.el-button--small) {
    font-size: 12px!important;

    --el-button-size: 24px!important;

    padding: 7px 6px 5px!important;
  }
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

.el-button-group>.el-button:first-child {
  border-bottom-right-radius: 0!important;
  border-top-right-radius: 0 !important;
}

.el-button-group>.el-button:last-child {
  border-bottom-left-radius: 0!important;
  border-top-left-radius: 0!important;
}

/* stylelint-disable-next-line selector-not-notation */
.el-button-group>.el-button:not(:first-child):not(:last-child) {
    border-radius: 0!important;
}


</style>
