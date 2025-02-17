import { today } from 'src/util'

const ITEM_SEARCH_CONDITION = {
  Rakuten: 'RakutenSearchItemCondition',
  Yahoo: 'YahooSearchItemCondition',
  Amazon: 'AmazonSearchItemCondition',
  Other: 'UnknownSearchItemCondition',
}

export const saveSearchItemCondition = (name, description, condition, saveDatas, storeCalculation, categoryName) => {

  const myCondition = { ...condition }
  // delete myCondition.cutType
  // delete myCondition.defaultPrice
  // delete myCondition.differ_num
  // delete myCondition.differ_price
  // delete myCondition.group_type
  // delete myCondition.is_include_others
  // delete myCondition.keyword
  // delete myCondition.other_price
  // delete myCondition.priceEnd
  // delete myCondition.priceStart
  // delete myCondition.price_segment_num
  // delete myCondition.segment_type
  // delete myCondition.show_num
  // delete myCondition.show_type
  // delete myCondition.sort_type

  myCondition.storeCalculation = storeCalculation

  const newData = {
    title: name,
    description,
    categoryName,
    createdAt: today(),
    saveData: { ...myCondition } // deep copy
  }

  const updatedData = [
    newData,
    ...saveDatas,
  ]

  return updatedData
}

/**
 * ローカルストレージからデータを読み込みます。
 *
 * @param {string} market - 'rakuten', 'yahoo', 'amazon'
 * @return {Object|null} saveData or Null
 */
export const loadSearchItemFromLocalStorage = (market) => {
  let name
  if (market === 'rakuten') {
    name = ITEM_SEARCH_CONDITION.Rakuten
  } else if (market === 'yahoo') {
    name = ITEM_SEARCH_CONDITION.Yahoo
  } else if (market === 'amazon') {
    name = ITEM_SEARCH_CONDITION.Amazon
  } else {
    name = ITEM_SEARCH_CONDITION.Other
  }
  // TODO: （仮置き）ちゃんと作るロード部分を作る
  console.log(name)
  const savedData = []
  // const savedData = localStorage.getItem(name)
  if (savedData) {
    return JSON.parse(savedData)
  }

  return null
}

/**
 * ローカルストレージにデータを保存します。
 *
 * @param {Object} saveData - 保存するデータオブジェクト。
 * @param {string} market - 'rakuten', 'yahoo', 'amazon', その他
 */
export const syncSearchItemConditionLocalStorage = (saveData, market) => {
  let name
  if (market === 'rakuten') {
    name = ITEM_SEARCH_CONDITION.Rakuten
  } else if (market === 'yahoo') {
    name = ITEM_SEARCH_CONDITION.Yahoo
  } else if (market === 'amazon') {
    name = ITEM_SEARCH_CONDITION.Amazon
  } else {
    name = ITEM_SEARCH_CONDITION.Other
  }

  localStorage.setItem(name, JSON.stringify(saveData))
}
