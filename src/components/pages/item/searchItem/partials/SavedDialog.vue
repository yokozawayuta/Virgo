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

const isShowDialogRef = ref(props.showDialogRef)

/**
 * データを削除する
 * @emits deleteData
 * @param {number} index - 番号
 * @returns {void}
 */
 const deleteData = (index) => {
  emits('deleteData', index)
}

/**
 * ダイアログを閉じる
 * @emits closeDialog
 * @returns {void}
 */
const closeDialog = () => {
  emits('closeDialog')
}

/**
 * UpDown と Rename からの emitsで、セーブデータを更新する
 *
 * @param {Array<Object>} newData - 更新するデータの配列。
 * @param {string} newData[].title - データのタイトル。
 * @param {string} newData[].description - データの詳細説明。形式は「ジャンル/最低価格/最高価格/その他の情報」となります。
 * @param {string} newData[].categoryName - カテゴリ名。ジャンルの情報を含みます。
 * @param {string} newData[].createdAt - データの作成日。フォーマットは "YYYY-MM-DD"。
 * @param {Object} newData[].saveData - 保存データの詳細。
 * @param {string} newData[].saveData.market - マーケット情報。例：'rakuten'。
 * @param {string} newData[].saveData.cid_path - カテゴリIDのパス。
 * @param {string} newData[].saveData.shop_keyword_like - ショップ関連のポジティブキーワード。
 * @param {string} newData[].saveData.shop_keyword_cut - ショップ関連のネガティブキーワード。
 * @param {string} newData[].saveData.item_keyword_like - アイテム関連のポジティブキーワード。
 * @param {string} newData[].saveData.item_keyword_cut - アイテム関連のネガティブキーワード。
 * @param {string} newData[].saveData.price_start - 検索対象の最小価格。
 * @param {string} newData[].saveData.price_end - 検索対象の最大価格。
 * @param {string} newData[].saveData.last_30_sales_start - 過去30日間の最低販売数。
 * @param {string} newData[].saveData.last_30_sales_end - 過去30日間の最大販売数。
 * @param {string} newData[].saveData.review_num_start - 最少レビュー数。
 * @param {string} newData[].saveData.review_num_end - 最大レビュー数。
 * @param {string} newData[].saveData.tag_keyword_like - タグ関連のポジティブキーワード。
 * @param {string} newData[].saveData.has_inventory - 在庫の有無。
 * @param {string} newData[].saveData.has_ads - 広告の有無。
 * @param {string} newData[].saveData.jan - JANコード。
 * @param {string} newData[].saveData.storeCalculation - ストア計算のバージョン。例：'v2'。
 *
 * @emits updateSaveData {newData}
 * @returns {void}
 */
const updateSaveData = (newData) => {
  emits('updateSaveData', newData)
}

/**
 * セーブデータを読み込みます。
 * @param {number} index
 * @emits loadSaveData {index}
 * @returns {void}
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
    isShowDialogRef.value = value
  }
)
</script>

<template>
  <el-dialog-v2
    v-model="isShowDialogRef"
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
