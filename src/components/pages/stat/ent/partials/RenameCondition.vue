<script setup>
import { reactive, toRefs } from 'vue'

import { ElMessage } from 'element-plus'

import { $t } from 'src/boot/i18n'

const props = defineProps({
  scope: {},
  items: {}
})
const emits = defineEmits(['updateSaveData'])

const state = reactive({
  isToggle: true,
  name: '',
  beforeKey: null,
  stashText: ''
})

const {
  isToggle,
  name
} = toRefs(state)

const toggle = (index) => {
  state.isToggle = !state.isToggle
}

const open = (text) => {
  state.stashText = text
  state.name = text
  toggle()
}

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
    rename(props.scope.$index)
  }
  state.beforeKey = e.key
}

</script>
<template>
  <div class="name">
    <div class="name__inner" v-if="isToggle">
      <a
        href="#"
        @click.prevent="load(props.scope.$index)"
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
      ></el-input>
      <el-button
        size="small"
        @click="rename(props.scope.$index)"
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
