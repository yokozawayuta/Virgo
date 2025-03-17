
<script setup>
import { reactive, computed, toRefs } from 'vue'
import { useRouter } from 'vue-router'

import { getChildrenList, getAllList } from '@/api/genre.js'

/**
 * @typedef {Object} CategoryItem
 * @property {string} cidPath - カテゴリのパス
 * @property {Array<Object>} list - サブカテゴリのリスト
 * @property {number} level - カテゴリのレベル
 */

/**
 * @typedef {Object} CategoryOption
 * @property {string} cid_path - カテゴリのパス
 * @property {string} title - カテゴリのタイトル
 */

/**
 * @typedef {Object} APIResponse
 * @property {number} code - APIレスポンスのステータスコード
 * @property {Object} data - APIレスポンスのデータ
 * @property {Array<CategoryOption>} data.children - 子カテゴリのリスト
 * @property {Array<CategoryItem>} data.list - 全カテゴリのリスト
 */

const props = defineProps(['cidPath', 'type'])

const emit = defineEmits(['callback'])
const route = useRouter()
const state = reactive({
  categoryList: []
})
const { categoryList } = toRefs(state)

/**
 * 市場タイプを取得する
 * @returns {string} 市場の種類
 */
 function getMallFromUrlParameter() {
  const market = route.currentRoute.value.query?.Cpage
  return market === 'amazon' ? 'amazontree' : market || 'rakuten'
}

const market = computed(() => getMallFromUrlParameter())

/**
 * カテゴリの初期化を行う
 * @param {boolean} flag - 強制的に初期化するかどうか
 */
 async function init(flag) {
  state.categoryList = []
  if (props.cidPath === '' || flag) {
    await fetchInitialCategory()
  } else {
    await fetchAndSetAllCategories()
  }
}
init()

/**
 * カテゴリの変更を処理する
 * @param {string} selectedCidPath - 選択されたカテゴリのパス
 * @param {Array<CategoryItem>} categoryOptions - 選択可能なカテゴリのリスト
 * @param {number} level - 選択されたカテゴリのレベル
 */
async function changeCategory(selectedCidPath, categoryOptions, level) {
  emit('callback', selectedCidPath, false)

  removeLowerLevelCategories(level)
  const isParent = isParentCategory(selectedCidPath, categoryOptions)
  if (isParent && selectedCidPath !== '') {
    await fetchSubcategories(selectedCidPath, level)
  }
  const newCidPath = getUpdatedCidPath(selectedCidPath, level)

  emit('callback', newCidPath, true)
}

/**
 * 指定レベルより下のカテゴリを削除
 * @param {number} level - 削除を開始するレベル
 */
 function removeLowerLevelCategories(level) {
  const itemsToRemove = Math.max(0, state.categoryList.length - level)
  state.categoryList.splice(level, itemsToRemove)
}

/**
 * 選択されたカテゴリが親カテゴリかを判定
 * @param {string} selectedCidPath - 選択されたカテゴリのパス
 * @param {Array<CategoryItem>} categoryOptions - 選択可能なカテゴリのリスト
 * @returns {boolean} 親カテゴリであれば `true` を返す
 */
 function isParentCategory(selectedCidPath, categoryOptions) {
  return categoryOptions.some(item => item.cid_path === selectedCidPath && item.is_parent)
}

/**
 * 新しいカテゴリのパスを決定する
 * @param {string} selectedCidPath - 選択されたカテゴリのパス
 * @param {number} level - 選択されたカテゴリのレベル
 * @returns {string} 更新後のカテゴリのパス
 */
 function getUpdatedCidPath(selectedCidPath, level) {
  if (selectedCidPath === '') {
    return level > 1 ? categoryList[level - 2]?.cidPath || '' : ''
  }
  return selectedCidPath
}

/**
 * 初期カテゴリを作成する
 * @returns {Promise<void>}
 */
 async function fetchInitialCategory() {
  /** @type {CategoryItem} */
  const obj = {
    cidPath: '',
    list: [],
    level: 1
  }
  const params = {
    product_type: props.type,
    cid_path: '',
    market: market.value
  }
  obj.list = await getData(params)
  obj.list.unshift({ cid_path: '', title: 'All' })
  state.categoryList.push(obj)
}

/**
 * サブカテゴリを取得し、カテゴリリストに追加する
 * @param {string} parentCidPath - 親カテゴリのパス
 * @param {number} level - 親カテゴリのレベル
 */
 async function fetchSubcategories(parentCidPath, level) {
  /** @type {CategoryItem} */
  const newCategory = {
    cidPath: '',
    list: [],
    level: level + 1
  }

  const params = {
    product_type: props.type,
    cid_path: parentCidPath,
    market: market.value
  }

  newCategory.list = await getData(params)

  if (newCategory.list.length > 0) {
    newCategory.list.unshift({ cid_path: '', title: 'All' })
    state.categoryList.push(newCategory)
  }
}

/**
 * すべてのカテゴリを取得して設定する
 * @returns {Promise<void>}
 */
async function fetchAndSetAllCategories() {
  const params = {
    product_type: props.type,
    cid_path: props.cidPath,
    market: market.value,
    is_buy: 0
  }
  const list = await getAllData(params)
  getAllChildren(list, 1)
}

/**
 * 全ての子カテゴリを取得する
 * @param {Array<CategoryItem>} childCategories - 子カテゴリの配列
 * @param {number} level - カテゴリのレベル
 */
function getAllChildren(childCategories, level) {
  /** @type {CategoryItem} */
  const currentCategory = {
    cidPath: '',
    list: [],
    level
  }
  childCategories.forEach((item) => {
    if (item.status.type === 0) {
      currentCategory.list.push(item)
    }
  })

  currentCategory.list.unshift({ cid_path: '', title: 'All' })
  let hasCheckedCategory = false

  childCategories.forEach((item) => {
    if (item.is_checked) {
      hasCheckedCategory = true
      currentCategory.cidPath = item.cid_path
      state.categoryList.push(currentCategory)

      // 子カテゴリがある場合、再帰的に処理する
      if (item.children.length > 0) {
        getAllChildren(item.children, level + 1)
      }
    }
  })
  if (!hasCheckedCategory) {
    state.categoryList.push(currentCategory)
  }
}

/**
 * APIからカテゴリデータを取得する
 * @param {Object} params - APIリクエストパラメータ
 * @param {string} params.product_type - 商品タイプ
 * @param {string} params.cid_path - カテゴリパス
 * @param {string} params.market - 市場の種類
 * @returns {Promise<Array<CategoryOption>>} 取得したカテゴリデータのリスト
 */
function getData(params) {
  return getChildrenList(params).then((res) => {
    /** @type {APIResponse} */
    if (res.data.code === 20000) {
      const arr = []
      res.data.data.children.forEach((item) => {
        if (item.status.type === 0) {
          arr.push(item)
        }
      })
      return arr
    } else {
      return []
    }
  })
}

/**
 * APIから全カテゴリデータを取得する
 * @param {Object} params - APIリクエストパラメータ
 * @param {string} params.product_type - 商品タイプ
 * @param {string} params.cid_path - カテゴリパス
 * @param {string} params.market - 市場の種類
 * @param {number} params.is_buy - 購入フラグ
 * @returns {Promise<Array<CategoryItem>>} 取得した全カテゴリデータのリスト
 */
function getAllData(params) {
  return getAllList(params).then((res) => {
    /** @type {APIResponse} */
    if (res.data.code === 20000) {
      return res.data.data.list
    } else {
      return []
    }
  })
}
</script>

<template>
  <div>
    <el-select
      v-for="(item, index) in categoryList"
      :key="index"
      v-model="item.cidPath"
      @change="changeCategory(item.cidPath, item.list, item.level)"
    >
      <el-option
        v-for="items in item.list"
        :key="items.cid_path"
        :label="items.title"
        :value="items.cid_path"
      ></el-option>
    </el-select>
  </div>
</template>
