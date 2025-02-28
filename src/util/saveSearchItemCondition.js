import { $t } from 'src/boot/i18n'
import store from 'src/store/index.js'
import { today, getStoreCalc, isMarketValid, isNumeric, isCidPath, FLAGS } from 'src/util'

const ITEM_SEARCH_CONDITION = {
  Rakuten: 'RakutenSearchItemCondition',
  Yahoo: 'YahooSearchItemCondition',
  Amazon: 'AmazonSearchItemCondition',
  Other: 'UnknownSearchItemCondition',
}

const UI_TEXT = {
  Gender: $t('$uiTextGender'),
  None: $t('$uiTextNone'),
  Female: $t('$uiTextFemale'),
  Male: $t('$uiTextMale'),
  Unknown: $t('$uiTextUnknown'),
  AllGenre: $t('$uiTextAllGenre'),
  NewestMonth: $t('$uiTextNewestMonth'),
  Algorism: $t('$uiTextAlgorism'),
  RakutenV2: $t('$rakutenV2'),
  RakutenV3: $t('$rakutenV3'),
  YahooV2: $t('$yahooV2'),
  YahooV3: $t('$yahooV3'),
  AmazonV1: $t('$uiTextAmazonV1'),
  AmazonV2: $t('$uiTextAmazonV2'),
  AmazonV3: $t('$amazonV3'),
  AmazonV4: $t('$amazonV4'),
  UnKnownAlgorism: $t('$uiTextUnKnownAlgorism'),
}

const MALL = {
  Rakuten: 'rakuten',
  Yahoo: 'yahoo',
  Amazon: 'amazon',
  AmazonTree: 'amazontree'
}

/**
 * 与えられた値が undefined でないかどうかを確認します。
 *
 * @param {any} string - チェック対象の値。
 * @returns {boolean} 値が undefined の場合は false を返します。
 */
const isNotUndefined = (string) => {
  return typeof string !== 'undefined';
}

/**
 * 指定された値が文字列かどうかを判定します。
 *
 * @param {*} string - 判定する値。
 * @returns {boolean} 値が文字列の場合は true、それ以外の場合は false。
 */
const isString = (string) => {
  return typeof string === 'string';
}

/**
 * 計算バージョンが有効かどうかを判定します。
 *
 * @param {string} version - チェックするバージョン文字列。
 * @returns {boolean} バージョン文字列が有効な形式の場合はtrue、そうでない場合はfalseを返します。
 */
const isValidCalculationVersion = (version) => {
  const regex = /^(v|ver)\d+$/;
  return regex.test(version);
}

export const saveSearchItemCondition = (name, description, params, saveDatas, storeCalculation, categoryName) => {

  const myCondition = { ...params }
  delete myCondition.curPage
  delete myCondition.dl_type
  delete myCondition.order_type
  delete myCondition.sort_type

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
  const savedData = localStorage.getItem(name)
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

/**
 * 商品情報を基に説明文を生成する関数。
 *
 * @param {Object} params - 検索条件を含むオブジェクト。
 * @param {Array} categoryTitles - パンくずリストのタイトルを含むオブジェクトの配列
 * @return {Array} 説明文とジャンル
 */
export const createSearchItemDescription = (params, categoryTitles) => {

  const genre = categoryTitles ? `${categoryTitles}/` : `${UI_TEXT.AllGenre}/`
  const jan = params.jan ? `${params.jan}/` : ''
  const shopKeywordLike = params.shop_keyword_like ? `${params.shop_keyword_like}/` : ''
  const itemKeywordLike = params.item_keyword_like ? `${params.item_keyword_like}/` : ''
  const priceStart = params.price_start ? `¥${params.price_start}` : '¥0'
  const priceEnd = params.price_end ? `¥${params.price_end}` : ''
  const price = `${priceStart}~${priceEnd}/`
  const tagKeywordLike = params.tag_keyword_like ? `${params.tag_keyword_like}` : ''
  const salesStart = params.last_30_sales_start ? `¥${params.last_30_sales_start}` : '¥0'
  const salesEnd = params.last_30_sales_end ? `${params.last_30_sales_end}` : ''
  const sales = `${salesStart}~${salesEnd}/`
  const hasInventory = params.has_inventory === 1 ? '在庫あり/' : params.has_inventory === 0 ?'在庫なし/' : ''
  const reviewNumStart = params.review_num_start ? `${params.review_num_start}` : '0'
  const reviewNumEnd = params.review_num_end ? `${params.review_num_end}` : ''
  const review = `${reviewNumStart}~${reviewNumEnd}/`
  const hasAds = params.has_ads === 1 ? '広告あり/' : params.has_ads === 0 ?'広告なし/' : ''

  let cPage
  if (params.market === MALL.Rakuten) {
    cPage = MALL.Rakuten
  } else if (params.market === MALL.Yahoo) {
    cPage = MALL.Yahoo
  } else if (params.market === MALL.Amazon || params.market === MALL.AmazonTree) {
    cPage = 'amazon'
  }
  const storeCalculation = store.state.example.calculation[cPage] || ''
  const storeCalculationText = getStoreCalc(params.market, storeCalculation)

  return [
    genre + jan + shopKeywordLike + itemKeywordLike + price + tagKeywordLike + sales + hasInventory + review + hasAds + storeCalculationText,
    genre
  ]
}

/**
 * データの各プロパティが正しいかどうかを検証し、不正なプロパティにはDEL_FLAGを設定します。
 *
 * @param {Object} data - 検証するデータオブジェクト。データオブジェクトには複数のキーと値が含まれます。
 * @param {string} data.cid_path - CIDパスを示す文字列。
 * @param {string} data.market - 市場名を示す文字列。
 * @param {string} data.has_ads - 広告の有無を示す文字列。
 * @param {string} data.has_inventory - 在庫の有無を示す文字列。
 * @param {string} data.item_keyword_cut - アイテムキーワードの前方一致を示す文字列。
 * @param {string} data.item_keyword_like - アイテムキーワードの部分一致を示す文字列。
 * @param {string} data.jan - JANコードを示す数値（文字列）。
 * @param {string} data.last_30_sales_end - 過去30日の売上終了値を示す数値（文字列）。
 * @param {string} data.last_30_sales_start - 過去30日の売上開始値を示す数値（文字列）。
 * @param {string} data.price_start - 価格範囲の開始値を示す数値（文字列）。
 * @param {string} data.price_end - 価格範囲の終了値を示す数値（文字列）。
 * @param {string} data.review_num_start - レビュー数の開始値を示す数値（文字列）。
 * @param {string} data.review_num_end - レビュー数の終了値を示す数値（文字列）。
 * @param {string} data.shop_keyword_cut - ショップキーワードの前方一致を示す文字列。
 * @param {string} data.shop_keyword_like - ショップキーワードの部分一致を示す文字列。
 * @param {string} data.storeCalculation - ストア計算のバージョンを示す文字列。
 * @param {string} data.tag_keyword_like - タグキーワードの部分一致を示す文字列。
 * @returns {Object} 修正されたデータオブジェクト。
 *
 */
export const validateInvalidPropertiesUtil = (data) => {
  const names = [
    { name: 'cid_path', func: isCidPath },
    { name: 'market', func: isMarketValid },
    { name: 'has_ads', func: isNotUndefined},
    { name: 'has_inventory', func: isNotUndefined},
    { name: 'item_keyword_cut', func: isString},
    { name: 'item_keyword_like', func: isString},
    { name: 'jan', func: isNumeric},
    { name: 'last_30_sales_end', func: isNumeric},
    { name: 'last_30_sales_start', func: isNumeric},
    { name: 'price_start',      func: isNumeric },
    { name: 'price_end',        func: isNumeric },
    { name: 'review_num_end', func: isNumeric},
    { name: 'review_num_start', func: isNumeric},
    { name: 'shop_keyword_cut', func: isString},
    { name: 'shop_keyword_like', func: isString},
    { name: 'storeCalculation', func: isValidCalculationVersion},
    { name: 'tag_keyword_like', func: isString},
  ]

  names.forEach(({ name, func }) => {
    if (!func(data[name])) {
      data[name] = FLAGS.DEL_FLAG
    }
  })
  return data
}

/**
 * データの各プロパティが正しいかどうかを検証し、不正なプロパティにはDEL_FLAGを設定します。Amazon版
 *
 * @param {Object} data - 検証するデータオブジェクト。データオブジェクトには複数のキーと値が含まれます。
 * @param {string} data.cid_path - CIDパスを示す文字列。
 * @param {string} data.market - 市場名を示す文字列。
 * @param {string} data.item_keyword_cut - アイテムキーワードの前方一致を示す文字列。
 * @param {string} data.item_keyword_like - アイテムキーワードの部分一致を示す文字列。
 * @param {string} data.jan - JANコードを示す数値（文字列）。
 * @param {string} data.last_30_sales_end - 過去30日の売上終了値を示す数値（文字列）。
 * @param {string} data.last_30_sales_start - 過去30日の売上開始値を示す数値（文字列）。
 * @param {string} data.price_start - 価格範囲の開始値を示す数値（文字列）。
 * @param {string} data.price_end - 価格範囲の終了値を示す数値（文字列）。
 * @param {string} data.review_num_start - レビュー数の開始値を示す数値（文字列）。
 * @param {string} data.review_num_end - レビュー数の終了値を示す数値（文字列）。
 * @param {string} data.storeCalculation - ストア計算のバージョンを示す文字列。
 * @param {string} data.tag_keyword_like - タグキーワードの部分一致を示す文字列。
 * @param {string} data.asin - asin
 * @param {string} data.review_rate_start - review
 * @param {string} data.review_rate_end - review
 * @param {string} data.shop_count_start - shop
 * @param {string} data.shop_count_end - shop
 * @param {string} data.shop_fba_count_start - fba
 * @param {string} data.shop_fba_count_end -fba
 * @param {string} data.amazon_self - retail
 * @returns {Object} 修正されたデータオブジェクト。
 *
 */
export const validateInvalidPropertiesAmazonUtil = (data) => {
  const names = [
    { name: 'cid_path', func: isCidPath },
    { name: 'market', func: isMarketValid },
    { name: 'item_keyword_cut', func: isString},
    { name: 'item_keyword_like', func: isString},
    { name: 'jan', func: isNumeric},
    { name: 'last_30_sales_end', func: isNumeric},
    { name: 'last_30_sales_start', func: isNumeric},
    { name: 'price_start',      func: isNumeric },
    { name: 'price_end',        func: isNumeric },
    { name: 'review_num_end', func: isNumeric},
    { name: 'review_num_start', func: isNumeric},
    { name: 'storeCalculation', func: isValidCalculationVersion},
    { name: 'tag_keyword_like', func: isString},
    { name: 'asin', func: isString},
    { name: 'review_rate_start', func: isNumeric},
    { name: 'review_rate_end', func: isNumeric},
    { name: 'shop_count_start', func: isNumeric},
    { name: 'shop_count_end', func: isNumeric},
    { name: 'shop_fba_count_start', func: isNumeric},
    { name: 'shop_fba_count_end', func: isNumeric},
    { name: 'amazon_self', func: isNotUndefined},
  ]

  names.forEach(({ name, func }) => {
    if (!func(data[name])) {
      data[name] = FLAGS.DEL_FLAG
    }
  })
  return data
}


/**
 * 条件オブジェクトを更新する。
 *
 * @param {Object} params - 商品検索の条件
 * @param {Object} saveData - 特定のセーブデータ
 * @returns {Object} 更新された商品検索条件。以下のプロパティを含む:
 * @property {string} has_ads - 広告の有無を表す。
 * @property {string} has_inventory - 在庫の有無を表す。
 * @property {string} item_keyword_cut - 商品名キーワードの一部を表す。
 * @property {string} item_keyword_like - 商品名に類似するキーワードを表す。
 * @property {string} jan - JANコードを表す。
 * @property {string} last_30_sales_end - 過去30日間の販売終了日を表す。
 * @property {string} last_30_sales_start - 過去30日間の販売開始日を表す。
 * @property {string} market - 市場名（例: "rakuten"）を表す。
 * @property {string} price_end - 価格の上限を表す。
 * @property {string} price_start - 価格の下限を表す。
 * @property {string} review_num_end - レビュー数の上限を表す。
 * @property {string} review_num_start - レビュー数の下限を表す。
 * @property {string} shop_keyword_cut - 店舗名キーワードの一部を表す。
 * @property {string} shop_keyword_like - 店舗名に類似するキーワードを表す。
 * @property {string} storeCalculation - ストア計算のバージョン（例: "v2"）を表す。
 * @property {string} tag_keyword_like - タグに類似するキーワードを表す。
 */
export const updateSearchConditionUtil = (params, saveData) => {
  const items = [
    'cid_path',
    'market',
    'has_ads',
    'has_inventory',
    'item_keyword_cut',
    'item_keyword_like',
    'jan',
    'last_30_sales_end',
    'last_30_sales_start',
    'price_start',
    'price_end',
    'review_num_end',
    'review_num_start',
    'shop_keyword_cut',
    'shop_keyword_like',
    'storeCalculation',
    'tag_keyword_like'
  ]
  const data = params
  items.forEach((item) => {
    if (saveData[item] === FLAGS.DEL_FLAG) {
      delete data[item]
    } else {
      data[item] = saveData[item]
    }
  })
  delete data.curPage
  delete data.dl_type
  delete data.order_type
  delete data.sort_type

  return data
}

/**
 * 条件オブジェクトを更新する。Amazon版
 *
 * @param {Object} params - 商品検索の条件
 * @param {Object} saveData - 特定のセーブデータ
 * @returns {Object} 更新された商品検索条件。以下のプロパティを含む:
 * @property {string} item_keyword_cut - 商品名キーワードの一部を表す。
 * @property {string} item_keyword_like - 商品名に類似するキーワードを表す。
 * @property {string} jan - JANコードを表す。
 * @property {string} last_30_sales_end - 過去30日間の販売終了日を表す。
 * @property {string} last_30_sales_start - 過去30日間の販売開始日を表す。
 * @property {string} market - 市場名（例: "rakuten"）を表す。
 * @property {string} price_end - 価格の上限を表す。
 * @property {string} price_start - 価格の下限を表す。
 * @property {string} review_num_end - レビュー数の上限を表す。
 * @property {string} review_num_start - レビュー数の下限を表す。
 * @property {string} storeCalculation - ストア計算のバージョン（例: "v2"）を表す。
 * @property {string} tag_keyword_like - タグに類似するキーワードを表す。
 * @property {string} data.asin - asin
 * @property {string} data.review_rate_start - review
 * @property {string} data.review_rate_end - review
 * @property {string} data.shop_count_start - shop
 * @property {string} data.shop_count_end - shop
 * @property {string} data.shop_fba_count_start - fba
 * @property {string} data.shop_fba_count_end -fba
 * @property {string} data.amazon_self - retail
 */
export const updateSearchConditionAmazonUtil = (params, saveData) => {
  // TODO: 値が戻らない。

  const items = [
    'cid_path',
    'market',
    'item_keyword_cut',
    'item_keyword_like',
    'jan',
    'last_30_sales_end',
    'last_30_sales_start',
    'price_start',
    'price_end',
    'review_num_end',
    'review_num_start',
    'storeCalculation',
    'tag_keyword_like',
    'asin',
    'review_rate_start',
    'review_rate_end',
    'shop_count_start',
    'shop_count_end',
    'shop_fba_count_start',
    'shop_fba_count_end',
    'amazon_self'
  ]
  const data = params
  items.forEach((item) => {
    if (saveData[item] === FLAGS.DEL_FLAG) {
      delete data[item]
    } else {
      data[item] = saveData[item]
    }
  })
  delete data.curPage
  delete data.dl_type
  delete data.order_type
  delete data.sort_type

  return data
}

export const geneValidatePass = (type, state) => {
  const validatePass = (rule, value, callback) => {
    if (
      ![undefined, ''].includes(state[type + '1']) &&
      !state[type + '1'].match(/^[0-9]*$/g)
    ) {
      callback(new Error($t('$shop_search_24')))
      return
    }
    if (
      ![undefined, ''].includes(state[type + '2']) &&
      !state[type + '2'].match(/^[0-9]*$/g)
    ) {
      callback(new Error($t('$shop_search_24')))
      return
    }

    if (
      ![undefined, ''].includes(state[type + '1']) &&
      ![undefined, ''].includes(state[type + '2'])
    ) {
      if (state[type + '1'] * 1 > state[type + '2'] * 1) {
        callback(new Error($t('$shop_search_24')))
      } else {
        callback()
      }
    } else {
      callback()
    }
  }
  return validatePass
}
