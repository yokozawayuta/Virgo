<script setup>
import { ref } from 'vue'

import { MoreFilled } from '@element-plus/icons-vue'

import { $t } from 'src/boot/i18n'
import { generateName } from 'src/util/saveLoadResetCondition'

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
  'publishSharedUrl'
])

const buttonRef = ref()
const button2Ref = ref()

const saveCondition = () => {
  const name = createName()
  const description = createDescription()
  emits('saveCondition', name, description)
}

const createName = () => {
  const name = generateName(props.items, null)
  return name
}

const createDescription = () => {
  const genderText = () => {
    const PREFIX = '性別：'
    const gen = props.condition.gender
    if (gen) {
      if ( gen === '0' ) {
        return `${PREFIX}指定なし`
      } else if ( gen === '1' ) {
        return `${PREFIX}女性`
      } else {
        return `${PREFIX}男性`
      }
    }
  }
  const genreText = () => {
    const genreLv1 = props.breadCrumb[3]?.title ? `${props.breadCrumb[3].title}` : ''
    const genreLv2 = props.breadCrumb[4]?.title ? `${props.breadCrumb[4].title}` : ''
    const genreLv3 = props.breadCrumb[5]?.title ? `${props.breadCrumb[5].title}` : ''
    if (props.breadCrumb[6]?.title) {
      return `${genreLv1}>${genreLv2}>${genreLv3}|`
    } else if (props.breadCrumb[5]?.title) {
      return `${genreLv1}>${genreLv2}|`
    } else {
      return `${genreLv1}|`
    }
  }
  const genre = genreText()
  const dateStart = props.condition.date_start ? `${props.condition.date_start}` : ''
  const dateEnd = props.condition.date_end ? `${props.condition.date_end}` : ''
  const date = `${dateStart}~${dateEnd}|`
  const maker = props.condition.maker_title ? `${props.condition.maker_title}|` : ''
  const brand = props.condition.brand_title ? `${props.condition.brand_title}|` : ''
  const shop = props.condition.shop_title ? `${props.condition.shop_title}|` : ''
  const priceStart = props.condition.price_start ? `${props.condition.price_start}` : '0'
  const priceEnd = props.condition.price_end ? `${props.condition.price_end}` : ''
  const price = `¥${priceStart}~¥${priceEnd}|`
  const gender = genderText()
  return genre + date + maker + brand + shop + price + gender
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
