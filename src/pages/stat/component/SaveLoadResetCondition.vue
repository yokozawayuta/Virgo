<script setup>
import { ref } from 'vue'

import { MoreFilled } from '@element-plus/icons-vue'
import { ClickOutside as vClickOutside, ElMessage } from 'element-plus'

const buttonRef = ref()
const button2Ref = ref()
const popoverRef = ref()
const popover2Ref = ref()

const hidePopover = () => {
  if (popoverRef.value) {
    popoverRef.value.hide()
  }
}

const hidePopover2 = () => {
  if (popover2Ref.value) {
    popover2Ref.value.hide()
  }
}

const load = () => {
  console.log('load')

}

const save = () => {
  const a = "新規条件１"
  ElMessage({
    message: `検索条件を「 ${a} 」として保存しました`,
    duration: 3000,
    type: 'success',
  })
}

const publish = () => {
  hidePopover2()
  ElMessage({
    message: 'URLをクリップボードにコピーしました',
    duration: 3000,
    type: 'success',
  })
}

</script>
<template>
  <el-button-group size="small" class="button-group">
    <el-button size="small" @click="save()">保存</el-button>
    <el-button size="small" ref="buttonRef" v-click-outside="hidePopover">読込</el-button>
    <el-button size="small" ref="button2Ref" v-click-outside="hidePopover2" :icon="MoreFilled"/>
  </el-button-group>
  <el-popover
    ref="popoverRef"
    :virtual-ref="buttonRef"
    trigger="hover"
    virtual-triggering
    :width="200"
    :offset="1"
  >
    <ul class="popover">
      <li class="popover__list">
        <a href="#" @click.prevent="load()" class="popover__list__link">
          <span class="popover__list__link__text"> Some content aaaaaaaaa</span>
        </a>
      </li>
      <li class="popover__list">
        <a href="#" @click.prevent="load()" class="popover__list__link">
          <span class="popover__list__link__text"> Some content aaaaaaaaa</span>
        </a>
      </li>
      <li class="popover__list">
        <a href="#" @click.prevent="load()" class="popover__list__link">
          <span class="popover__list__link__text"> Some content aaaaaaaaa</span>
        </a>
      </li>
      <li class="popover__list">
        <a href="#" @click.prevent="load()" class="popover__list__link">
          <span class="popover__list__link__text"> Some content aaaaaaaaa</span>
        </a>
      </li>
      <li class="popover__list">
        <a href="#" @click.prevent="load()" class="popover__list__link">
          <span class="popover__list__link__text"> Some content aaaaaaaaa</span>
        </a>
      </li>
      <li class="popover__list">
        <a href="#" @click.prevent="load()" class="popover__list__link">
          <span class="popover__list__link__text"> Some content aaaaaaaaa</span>
        </a>
      </li>
      <li class="popover__list">
        <a href="#" @click.prevent="load()" class="popover__list__link">
          <span class="popover__list__link__text"> Some content aaaaaaaaa</span>
        </a>
      </li>
      <li class="popover__list">
        <a href="#" @click.prevent="load()" class="popover__list__link">
          <span class="popover__list__link__text"> Some content aaaaaaaaa</span>
        </a>
      </li>
      <li class="popover__list">
        <a href="#" @click.prevent="load()" class="popover__list__link">
          <span class="popover__list__link__text"> Some content aaaaaaaaa</span>
        </a>
      </li>
      <li class="popover__list">
        <a href="#" @click.prevent="load()" class="popover__list__link">
          <span class="popover__list__link__text"> Some content aaaaaaaaa</span>
        </a>
      </li>
    </ul>
    <el-divider class="divider"></el-divider>
    <ul class="popover">
      <li class="popover__list--more">
        <a href="#" @click.prevent="hidePopover()" class="popover__list__link">
          <span class="popover__list__link__text"> もっと見る・編集</span>
        </a>
      </li>
    </ul>
  </el-popover>
  <el-popover
    ref="popover2Ref"
    :virtual-ref="button2Ref"
    trigger="hover"
    virtual-triggering
    :width="150"
    :offset="1"
    transition="fade-in-linear"
  >
    <ul class="popover">
      <li class="popover__list--more">
        <a href="#" @click.prevent="publish()" class="popover__list__link">
          <span class="popover__list__link__text">URLで共有</span>
        </a>
      </li>
    </ul>
  </el-popover>
</template>

<style scoped lang="scss">
.button-group {
  display: flex;
  justify-content: flex-end;
  width: 102px;
}

.popover {
  margin: 0;
  padding: 0;

  &__list {
    line-height: 200%;
    list-style: none;

    &--more{
          text-align: center;
        }

    &__link{
      &__text {
        text-wrap: nowrap;

        &--more{
          text-align: center;
        }
      }
    }
  }

}

.divider {
  margin: 12px 0;
}

:deep(.el-popper.is-light.el-popover){
  width: auto!important;
}

.fade-in-linear {
  transition: opacity 0.1s ease;
}

:deep(.el-button--small) {
  border-radius: calc(var(--el-border-radius-base) - 1px)!important;
  color: #333;
  font-size: 12px!important;
  height: var(--el-button-size)!important;

  --el-button-size: 24px!important;

  padding: 7px 6px 6px!important;
}
</style>
