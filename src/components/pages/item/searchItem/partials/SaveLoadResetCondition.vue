<script setup>
import { ref, computed } from 'vue'

import { ElMessage } from 'element-plus'

import { $t } from 'src/boot/i18n'
import {
  publishSharedUrlUtil
} from 'src/util/'

import ButtonGroup from 'src/components/pages/item/searchItem/partials/ButtonGroup.vue'
import SavedDialog from 'src/components/pages/item/searchItem/partials/SavedDialog.vue'

import store from '@/store/index.js'

const props = defineProps({
  params: {},
  saveDatas: {},
  categoryTitles: null,
})

const emits = defineEmits([
  'deleteSaveData',
  'saveCondition',
  'updateCondition',
  'updateSaveData',
  'loadSaveData'
])

/**
 * @type {import('vue').Ref<boolean>}
 */
const showDialogRef =ref(false)

/**
 * @type {number}
 */
const count = computed(() => {
  return props.saveDatas.length
})

/**
 * ButtonGroup からの emitで、保存条件を処理する関数
 *
 * @param {string} name - 名前
 * @param {string} description - 説明
 * @param {string} categoryName - カテゴリ名
 */
const saveCondition = (name, description, categoryName) => {
  const MAX = 50
  if( count.value < MAX) {
    emits('saveCondition', name, description, categoryName)
    ElMessage({
      message: $t('$saveSearchCondition', { name }),
      duration: 3000,
      type: 'success',
    })
  } else {
    ElMessage({
      message: $t('$exceededLimit', { MAX }),
      duration: 3000,
      type: 'error',
    })
  }
}

/**
 * ButtonGroup からの emit で、共有URLを生成し、クリップボードにコピーします。
 * @async
 * @returns {void}
 */
const publishSharedUrl = async () => {
  try {
    const text = publishSharedUrlUtil(props.saveDatas, props.params.market, '/v/item/search')
    await navigator.clipboard.writeText(text);
    ElMessage({
      message: $t('$copiedUrlToClipboard'),
      duration: 3000,
      type: 'success',
    })
  } catch (e) {
    ElMessage({
      message: $t('$failedToCopyUrl'),
      duration: 3000,
      type: 'error',
    })
  }
}

/**
 * SaveDialog からの emitで、指定されたインデックスのデータを削除します。
 * @param {number} index - 削除するデータのインデックス。
 * @returns {void}
 */
const deleteData = (index) => {
  emits('deleteSaveData', index)
}

/**
 * SaveDialog からの emitで、ダイアログを閉じます。
 * @returns {void}
 */
const closeDialog = () => {
  showDialogRef.value = false
}

/**
 * SaveDialog からの emitで、検索条件を更新します。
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
 * @returns {void}
 */
const updateSaveData = (newData) => {
  emits('updateSaveData', newData)
}

/**
 * ButtonGroup, SaveDialog からの emitで、指定されたインデックスのデータを削除します。
 * @param {number} index - 削除するデータのインデックス。
 * @returns {void}
 */
const loadSaveData = (index) => {
  emits('loadSaveData', index)
  if (showDialogRef.value) {
    showDialogRef.value = false
  }
}

/**
 * ButtonGroup からの emit で、ダイアログを開きます
 * @returns {void}
 */
const openDialog = () => {
  showDialogRef.value = true
  store.dispatch('item/setRenameCondition', [])
}

</script>

<template>
  <div>
    <ButtonGroup
      :params="props.params"
      :items="props.saveDatas"
      :categoryTitles="props.categoryTitles"
      @saveCondition="saveCondition"
      @loadSaveData="loadSaveData"
      @openDialog="openDialog"
      @publishSharedUrl="publishSharedUrl"
    />
    <SavedDialog
      :items="props.saveDatas"
      :showDialogRef="showDialogRef"
      @deleteData="deleteData"
      @closeDialog="closeDialog"
      @updateSaveData="updateSaveData"
      @loadSaveData="loadSaveData"
    />
  </div>
</template>
