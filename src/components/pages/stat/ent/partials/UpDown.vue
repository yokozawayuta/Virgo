<script setup>
import { ArrowUp, ArrowDown } from '@element-plus/icons-vue'

const prop = defineProps({
  scope: {},
  items: {},
})

const emits = defineEmits([
  'updateSaveData',
])


/**
 * 指定された要素を1つ上に移動します。
 *
 * @param {number} index - 移動させる要素のインデックス。
 * @returns {void}
 */
const up = (index) => {
  const items = prop.items
  if (index > 0) {
    const temp = items[index]
    items[index] = items[index - 1]
    items[index - 1] = temp
    emits('updateSaveData' , items)
  }
}


/**
 * 指定された要素を1つ下に移動します。
 *
 * @param {number} index - 移動させる要素のインデックス。
 * @returns {void}
 */
const down = (index) => {
  const items = prop.items
  if (index < items.length - 1) {
    const temp = items[index]
    items[index] = items[index + 1]
    items[index + 1] = temp
    emits('updateSaveData' , items)
  }
}

</script>
<template>
  <div class="up-down">
    <el-button size="small" @click="up(prop.scope.$index)" :icon="ArrowUp"/>
    <el-button size="small" @click="down(prop.scope.$index)" :icon="ArrowDown"/>
  </div>
</template>
<style scoped lang="scss">
.up-down {
  .el-button+.el-button {
    margin-left: 2px;
  }
}
</style>
