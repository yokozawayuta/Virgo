import { isEqual } from 'lodash'

/**
 * LocalStorage key 存在チェック
 * @return {boolean}
 */
export const isSet = (key) => {
  return !!(localStorage.getItem(key));
}

/**
 * 価格指定の空白を削除する関数
 * @param {Object} json
 * @return {Object}
 */
  const deleteBlank = (json) => {
  if (json.length !== 0) {
    json.forEach((condition) => {
      if (condition.price_start === '') {
        delete condition.price_start
      }
      if (condition.price_end === '') {
        delete condition.price_end
      }
    })
    return json
  } else {
    return json
  }
}

/**
 * LocalStorageから前回検索を取得
 * @returns {Object} 検索条件オブジェクト
 */
export const loadPrevious = (key) => {
  const string = isSet(key) ? localStorage.getItem(key) : '[]'
  const json = JSON.parse(string)
  const result = deleteBlank(json)
  return result
}

/**
 * 重複チェックする。重複インデックス or 見つからない時は -1 を返す。
 * @param {Object} condition - 現在の条件
 * @param {Object} list - LocalStorageにある過去の条件
 * @returns {number}
 */
const isDuplicate = (condition, list) => {
  let duplicateIndex = -1
  if(list > 2) {
    return duplicateIndex
  }
  list.some((item, index) => {
    if (isEqual(item, condition)) {
      duplicateIndex = index
      return true
    }
    return false
  })
  return duplicateIndex
}

/**
 * （重複ある場合）最後の要素と交換
 * @param {number} index - 重複しているインデックス
 * @param {Object} list - LocalStorageにある過去の条件
 */
const swap = (index, list) => {
  const last = list[list.length - 1]
  list[list.length - 1] = list[index]
  list[index] = last
  return list
}

/**
 * （重複ない場合）5個未満なら追加
 * @param {Object} condition - 現在の条件
 * @param {Object} conditionList - LocalStorageにある過去の条件
 */
const add = (condition, conditionList) => {
  const MAX = 5
  const list = conditionList
  if (list.length >= MAX) {
    list.shift()
  }
  list.push(condition)
  return list
}

/**
 * 検索条件を保存
 * @return {void}
 */
export const saveConditionList = (condition, key) => {
  let list = loadPrevious(key)
  const duplicateIndex = isDuplicate(condition, list)
  if (duplicateIndex === -1) {
    list = add(condition, list)
  } else {
    list = swap(duplicateIndex,list)
  }
  const adjusted = deleteBlank(list)
  localStorage.setItem(key, JSON.stringify(adjusted))
}
