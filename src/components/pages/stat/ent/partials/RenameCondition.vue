<script setup>
import { reactive, toRefs, computed} from 'vue'

import { ElMessage } from 'element-plus'

import { $t } from 'src/boot/i18n'

import store from '@/store/index.js'

const props = defineProps({
  scope: {},
  items: {},
})
const emits = defineEmits([
  'updateSaveData',
  'loadSaveData',
])


const state = reactive({
  idx: props.scope.$index,
  name: '',
  beforeKey: null,
  stashText: ''
})
const { idx, name } = toRefs(state)

const isOpen = computed(() => store.getters['stat/getIsOpen'](state.idx))

const toggle = () => {
  if (isOpen.value) {
    store.dispatch('stat/openRenameForm', state.idx)
  } else {
    store.dispatch('stat/closeRenameForm', state.idx)
  }
}


/**
 * テキストを保持してフォームを開く
 * @param {string} text
 */
const open = (text) => {
  state.stashText = text
  state.name = text
  toggle()
}


/**
 * 保存データを読み込みます。
 * @param {number} index
 * @emits loadSaveData - 発火イベント。
 */
const loadSaveData = (index) => {
  emits('loadSaveData', index)
}


/**
 * saveDatas の指定された index のタイトルを変更します。
 * @param {number} index
 */
const rename = (index) => {
  const items = props.items
  const titles = items.map(item => item.title)
  delete titles[index]
  const string = name.value

  if (titles.includes(string)) {
    ElMessage({
      message: $t('$stringIsAlreadyExist', { string }),
      duration: 3000,
      type: 'error',
    })
  } else {
    items[index].title = name.value
  }

  emits('updateSaveData' , items)
  toggle()
}


/**
 * Backspaceキーが連続して押された場合、元に戻す
 * Enterキーが連続して押された場合、`rename`関数を呼び出す。
 * @param {KeyboardEvent} e - キーボードイベント
 * @return {void}
 */
const onKeyup = (e) => {
  if (
    state.beforeKey === 'Backspace' &&
    e.key === 'Backspace' &&
    state.name === ''
  ) {
    toggle()
    state.name = state.stashText
  } else if (
    state.beforeKey === 'Enter' &&
    e.key === 'Enter'
  ) {
    rename(state.idx)
  }
  state.beforeKey = e.key
}

</script>
<template>
  <div class="name">
    <div class="name__inner" v-if="isOpen">
      <a
        href="#"
        @click.prevent="loadSaveData(idx)"
      >
        <span >
          {{ props.scope.row.title }}
        </span>
      </a>
      <el-button
        size="small"
        @click="open(props.scope.row.title)"
      >
        {{ $t('$change') }}
      </el-button>
    </div>
    <div class="name__inner" v-else>
      <el-input
        v-model="name"
        ref="elInput"
        class="input"
        clearable
        @keyup="onKeyup"
        maxlength="13"
      ></el-input>
      <el-button
        size="small"
        @click="rename(idx)"
      >
        {{ $t('$decision') }}
      </el-button>
    </div>
  </div>
</template>
<style scoped lang="scss">
.name {
  align-items: 22px;
  display: flex;

  &__inner{
    display: flex;
    justify-content: space-between;
    width: 100%;
  }
}

:deep(.el-input) {
  position: relative;
  top: -1px;
}

:deep(.el-input__inner) {
  height: 22px;
}
</style>
