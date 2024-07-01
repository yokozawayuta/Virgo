<script setup>
import { reactive, toRefs } from 'vue'

const prop = defineProps({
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
  const items = prop.items
  items[index].title = name.value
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
    rename()
  }
  state.beforeKey = e.key
}

</script>
<template>
  <div class="name">
    <div class="name__inner" v-if="isToggle">
      <a
        href="#"
        @click.prevent="load(prop.scope.$index)"
      >
        <span >
          {{ prop.scope.row.title }}
        </span>
      </a>
      <el-button
        size="small"
        @click="open(prop.scope.row.title)"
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
        @click="rename(prop.scope.$index)"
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
