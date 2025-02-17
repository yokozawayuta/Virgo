<script setup>
import { ref, watch } from 'vue'

import { $t } from 'src/boot/i18n'

import DescriptionCondition from 'src/components/pages/stat/ent/partials/DescriptionCondition.vue'
import RenameCondition from 'src/components/pages/stat/ent/partials/RenameCondition.vue'
import UpDown from 'src/components/pages/stat/ent/partials/UpDown.vue'

const props = defineProps({
  showDialogRef: {},
  items: {},
})

const emits = defineEmits([
  'deleteData',
  'closeDialog',
  'updateSaveData',
  'loadSaveData',
])

const local = ref(props.showDialogRef)

/**
 * データを削除する
 * @emits deleteData
 */
 const deleteData = (index) => {
  emits('deleteData', index)
}


/**
 * ダイアログを閉じる
 * @emits closeDialog
 */
const closeDialog = () => {
  emits('closeDialog')
}


/**
 * UpDown と Rename からの emits
 * セーブデータを更新する
 * @param {Object} newData - 新しいデータ
 * @emits updateSaveData {newData}
 */
const updateSaveData = (newData) => {
  emits('updateSaveData', newData)
}


/**
 * セーブデータを読み込みます。
 * @param {number} index
 * @emits loadSaveData {index}
 */
const loadSaveData = (index) => {
  emits('loadSaveData', index)
}


watch(
  /**
   * `showDialogRef`プロパティの変更を監視
   * @param {boolean} newValue
   */
  () => props.showDialogRef,
  (value) => {
    local.value = value
  }
)
</script>

<template>
  <el-dialog-v2
    v-model="local"
    style="width: 80%"
    :title="title"
    top="20vh"
    :append-to-body="true"
    modal-class="nint-dialog"
    :modal="false"
    v-bind="$attrs"
    @close="closeDialog"
  >
    <template #header>
      <div class="dialog-title">
        {{ $t('$savedConditions') }}
      </div>
    </template>
    <div class="dialogCotent">
      <el-table
        :data="props.items"
        style="width: 100%"
      >
        <el-table-column
          prop="index"
          label="順番"
          width="40"
        >
          <template #default="scope">
            <UpDown
              :scope="scope"
              :items="items"
              @up="up"
              @down="down"
              @updateSaveData="updateSaveData"
            />
          </template>
        </el-table-column>
        <el-table-column
          prop="title"
          label="名前"
          width="80"
        >
          <template  #default="scope">
            <RenameCondition
              :scope="scope"
              :items="items"
              @updateSaveData="updateSaveData"
              @loadSaveData="loadSaveData"
            />
          </template>
        </el-table-column>
        <el-table-column
          prop="description"
          label="説明"
          width="200"
        >
          <template  #default="scope">
            <DescriptionCondition :scope="scope"/>
          </template>
        </el-table-column>
        <el-table-column
          prop="index"
          label="削除"
          width="25"
        >
          <template #default="scope">
            <el-button
              size="small"
              @click="deleteData(scope.$index)"
            >
              {{ $t('$delete3') }}
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>
  </el-dialog-v2>
</template>

<style scoped lang="scss">
:deep(.el-table .cell) {
  overflow: visible;
}

:deep(.el-button--small) {
  border-radius: calc(var(--el-border-radius-base) - 1px)!important;
  color: #333;
  font-size: 12px!important;
  height: var(--el-button-size)!important;
  padding: 7px 6px 5px!important;

  --el-button-size: 24px!important;
}

.dialogCotent {
  height: 60vh;
  overflow-y: scroll;
}
</style>
