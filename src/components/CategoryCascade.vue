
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

// ECAPIからの返る数字の意味と番号
const RESPONSE_CODE = {
  SUCCESS: 20000,
  NOT_LOGIN: 30001,
  PARAM_NOT_FOUND: 40001,
  PERMISSION_DENIED: 60001
}

const props = defineProps(['cidPath', 'type'])

const emit = defineEmits(['callback'])
const route = useRouter()
const state = reactive({
  categoryList: []
})
const { categoryList } = toRefs(state)

/**
 * モールを取得する。
 * ?Cpage がない場合 Rakuten です。
 * ?Cpage=amazon の場合、ネット型をツリー型に変換します。
 *
 * @returns {string} 市場の種類
 */
const getMallFromUrlParameter = () => {
  const market = route.currentRoute.value.query?.Cpage
  return market === 'amazon' ? 'amazontree' : market || 'rakuten'
}

const market = computed(() => getMallFromUrlParameter())

/**
 * APIからカテゴリデータを取得する
 * @param {Object} params - APIリクエストパラメータ
 * @param {string} params.product_type - 商品タイプ
 * @param {string} params.cid_path - カテゴリパス
 * @param {string} params.market - 市場の種類
 * @returns {Promise<Array<CategoryOption>>} 取得したカテゴリデータのリスト
 */
const getData = async (params) => {
  try {
    const res = await getChildrenList(params)
    if (res.data.code === RESPONSE_CODE.SUCCESS) {
      return res.data.data.children.filter(item => item.status.type === 0)
    } else {
      console.error('getData() APIエラー:', res.data)
      return []
    }
  } catch (error) {
    console.error('getData() ネットワークエラー:', error)
    return []
  }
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
const getAllData = async (params) => {
  try {
    const res = await getAllList(params)
    if (res.data.code === RESPONSE_CODE.SUCCESS) {
      return res.data.data.list
    } else {
      console.error('getAllData() APIエラー:', res.data)
      return []
    }
  } catch (error) {
    console.error('getAllData() ネットワークエラー:', error)
    return []
  }
}

/**
 * 全ての子カテゴリを取得する
 * @param {Array<CategoryItem>} childCategories - 子カテゴリの配列
 * @param {number} level - カテゴリのレベル
 */
const getAllChildren = (childCategories, level) => {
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
 * Lv1カテゴリを作成する
 * @returns {Promise<void>}
 */
const fetchInitialCategory = async () => {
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
 * すべてのカテゴリを取得して設定する
 * @returns {Promise<void>}
 */
const fetchAndSetAllCategories = async () => {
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
 * カテゴリの初期化を行う
 * @param {boolean} flag - 強制的に初期化するかどうか
 */
const init = async (flag) => {
  state.categoryList = []
  if (props.cidPath === '' || flag) {
    await fetchInitialCategory()
  } else {
    await fetchAndSetAllCategories()
  }
}
init()

/**
 * サブカテゴリを取得し、カテゴリリストに追加する
 * @param {string} parentCidPath - 親カテゴリのパス
 * @param {number} level - 親カテゴリのレベル
 */
const fetchSubcategories = async (parentCidPath, level) => {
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
 * 新しいカテゴリのパスを決定する
 * @param {string} selectedCidPath - 選択されたカテゴリのパス
 * @param {number} level - 選択されたカテゴリのレベル
 * @returns {string} 更新後のカテゴリのパス
 */
 const getUpdatedCidPath = (selectedCidPath, level) => {
  if (selectedCidPath === '') {
    return level > 1 ? categoryList[level - 2]?.cidPath || '' : ''
  }
  return selectedCidPath
}

/**
 * 指定レベルより下のカテゴリを削除
 * @param {number} level - 削除を開始するレベル
 */
const removeLowerLevelCategories = (level) => {
  const itemsToRemove = Math.max(0, state.categoryList.length - level)
  state.categoryList.splice(level, itemsToRemove)
}

/**
 * 選択されたカテゴリが親カテゴリかを判定
 * @param {string} selectedCidPath - 選択されたカテゴリのパス
 * @param {Array<CategoryItem>} categoryOptions - 選択可能なカテゴリのリスト
 * @returns {boolean} 親カテゴリであれば `true` を返す
 */
const isParentCategory = (selectedCidPath, categoryOptions) => {
  return categoryOptions.some(item => item.cid_path === selectedCidPath && item.is_parent)
}

/**
 * 選択されたカテゴリのラベル（タイトル）を取得し、`>` で連結する
 * `>All` という文字列が含まれている場合は削除し、最終的な結果を `emit` する
 *
 * @fires getCategoryTitles - 取得したカテゴリ名の文字列を親コンポーネントに送信
 */
const getLabels = () => {
  const keys = []
  const selectedTitles = []
  state.categoryList.forEach(category => {
    keys.push(category.cidPath)
    if (category && category.list) {
      category.list.forEach(item => {
        if (item.cid_path === category.cidPath) {
          selectedTitles.push(item.title)
        }
      })
    }
  })
  const combinedString = selectedTitles.join('>')
  const moldedString = combinedString.replace('>All','')
  emit('getCategoryTitles', moldedString)
}

/**
 * カテゴリの変更を処理する
 * @param {string} selectedCidPath - 選択されたカテゴリのパス
 * @param {Array<CategoryItem>} categoryOptions - 選択可能なカテゴリのリスト
 * @param {number} level - 選択されたカテゴリのレベル
 */
const changeCategory = async (selectedCidPath, categoryOptions, level) => {
  emit('callback', selectedCidPath, false)

  removeLowerLevelCategories(level)
  const isParent = isParentCategory(selectedCidPath, categoryOptions)
  if (isParent && selectedCidPath !== '') {
    await fetchSubcategories(selectedCidPath, level)
  }
  const newCidPath = getUpdatedCidPath(selectedCidPath, level)

  emit('callback', newCidPath, true)
  getLabels()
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
