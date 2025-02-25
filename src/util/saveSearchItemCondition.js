import { $t } from 'src/boot/i18n'
import store from 'src/store/index.js'
import { today, getNewestMonth, getStoreCalc, isMarketValid, isNumeric, isCidPath, FLAGS } from 'src/util'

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

const STAT = {
  Type1: $t('$statType1'),
  Type2: $t('$statType2'),
  Type3: $t('$statType3'),
  Type4: $t('$statType4'),
  Type5: $t('$statType5'),
  Type7: $t('$statType7'),
}

const MALL = {
  Rakuten: 'rakuten',
  Yahoo: 'yahoo',
  Amazon: 'amazontree',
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

// TOOD: 全体的に
/**
 * 商品情報を基に説明文を生成する関数。
 *
 * @param {Array} items - 商品のリスト。
 * @param {Object} params - 検索条件を含むオブジェクト。
 * @param {Array} breadCrumb - パンくずリストのタイトルを含むオブジェクトの配列
 * @return {string} 説明文
 */
export const createSearchItemDescription = (params, breadCrumb) => {

  console.log(breadCrumb)

  // 性別を返す
  const genderText = () => {
    const PREFIX = UI_TEXT.Gender
    const gen = params.gender
    if (gen) {
      if ( gen === '0' ) {
        return `${PREFIX}${UI_TEXT.None}/`
      } else if ( gen === '1' ) {
        return `${PREFIX}${UI_TEXT.Female}/`
      } else {
        return `${PREFIX}${UI_TEXT.Male}/`
      }
    } else {
      return '' // 性別の記述を省略
    }
  }

  // ジャンル名を返す
  const genreText = () => {
    const genreLv1 = breadCrumb[3]?.title ? `${breadCrumb[3].title}` : ''
    const genreLv2 = breadCrumb[4]?.title ? `${breadCrumb[4].title}` : ''
    const genreLv3 = breadCrumb[5]?.title ? `${breadCrumb[5].title}` : ''
    if (breadCrumb[6]?.title) {
      return `${genreLv1}>${genreLv2}>${genreLv3}/`
    } else if (breadCrumb[5]?.title) {
      return `${genreLv1}>${genreLv2}/`
    } else if (
      breadCrumb[3]?.title === STAT.Type1 ||
      breadCrumb[3]?.title === STAT.Type2 ||
      breadCrumb[3]?.title === STAT.Type3 ||
      breadCrumb[3]?.title === STAT.Type4 ||
      breadCrumb[3]?.title === STAT.Type5 ||
      breadCrumb[3]?.title === STAT.Type7
    ){
      return `${UI_TEXT.AllGenre}/`
    } else {
      return `${genreLv1}/`
    }
  }

  // 最新月 or yyyy-mm を返す
  const checkNewest = (month) => {
    const newest = getNewestMonth()
    if (month === newest) {
      return UI_TEXT.NewestMonth
    } else {
      return month
    }
  }

  const genre = genreText()
  const dateStart = params.date_start ? `${checkNewest(params.date_start)}` : ''
  const dateEnd = params.date_end ? `${checkNewest(params.date_end)}` : ''
  const date = `${dateStart}~${dateEnd}/`
  const maker = params.maker_title ? `${params.maker_title}/` : ''
  const brand = params.brand_title ? `${params.brand_title}/` : ''
  const shop = params.shop_title ? `${params.shop_title}/` : ''
  const priceStart = params.price_start ? `¥${params.price_start}` : '¥0'
  const priceEnd = params.price_end ? `¥${params.price_end}` : ''
  const price = `${priceStart}~${priceEnd}/`
  const gender = genderText()
  let cPage
  if (params.market === MALL.Rakuten) {
    cPage = MALL.Rakuten
  } else if (params.market === MALL.Yahoo) {
    cPage = MALL.Yahoo
  } else if (params.market === MALL.Amazon) {
    cPage = 'amazon'
  }
  const storeCalculation = store.state.example.calculation[cPage] || ''
  const storeCalculationText = getStoreCalc(params.market, storeCalculation)

  // console.log(genre + date + maker + brand + shop + price + gender + storeCalculationText)
  // /~/¥0~/不明なアルゴリズム
  return [
    genre + date + maker + brand + shop + price + gender + storeCalculationText, // description
    genre // categoryName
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
export const checkSearchConditionLoadDataUtil = (data) => {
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
