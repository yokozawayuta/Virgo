import LZString from 'lz-string'

import { $t } from 'src/boot/i18n'
import store from 'src/store/index.js'
import { getNewestMonth, today } from 'src/util'

const ENT = 'ent'
const MALL = {
  Rakuten: 'rakuten',
  Yahoo: 'yahoo',
  Amazon: 'amazontree',
}
const FLAGS = {
  DEL_FLAG: 'delete',
  NEWEST: 'newest',
}
const LEFT_NAVI_CONDITION = {
  Rakuten: 'RakutenStatEntLeftNaviCondition',
  Yahoo: 'YahooStatEntLeftNaviCondition',
  Amazon: 'AmazonStatEntLeftNaviCondition',
  Other: 'UnknownStatEntLeftNaviCondition',
}

const STAT = {
  Type1: $t('$statType1'),
  Type2: $t('$statType2'),
  Type3: $t('$statType3'),
  Type4: $t('$statType4'),
  Type5: $t('$statType5'),
  Type7: $t('$statType7'),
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

const CID_PATTERN = /^[1-3].*@$/
const SHOP_CODE_PATTERN = /^[1-3]#:@/


/**
 * モールが有効かどうか調べる
 *
 * @param {string} market
 * @returns {boolean} - [rakuten, yahoo, amazon] であれば true
 */
const isMarketValid = (market) => {
  return [MALL.Rakuten, MALL.Yahoo, MALL.Amazon].includes(market)
}


/**
 * 製品タイプが enterprise かどうか調べる
 *
 * @param {string} string
 * @returns {boolean} ent なら true
 */
const isEnt = (string) => {
  return string === ENT
}


/**
 * 空白ではないか調べる
 *
 * @param {string} string
 * @returns {boolean} - 空でなければtrue
 */
const isNotEmpty = (string) => {
  return string !== ''
}


/**
 * "NEWEST" または "" であるか調べる
 *
 * @param {string} string
 * @returns {boolean}
 */
const isNewestOrEmpty = (string) => {
  return string !== FLAGS.NEWEST && string !== ''
}


/**
 * cid_path のパターンに一致するかどうか調べる
 *
 * @param {string} cidPath
 * @returns {boolean}
 */
const isCidPath = (cidPath) => {
  return CID_PATTERN.test(cidPath)
}


/**
 * SHOP_CODE_PATTERN に一致するかどうか調べる
 *
 * @param {string} shopCode
 * @returns {boolean}
 */
const isShopCode = (shopCode) => {
  return SHOP_CODE_PATTERN.test(shopCode)
}


/**
 * 文字列として扱われている数字かどうか調べる
 *
 * @param {string} string
 * @returns {boolean}
 */
const isNumeric = (string) => {
  return !isNaN(Number(string))
}


/**
 * 文字列にかかわらず false
 *
 * @param {string} string - 不使用
 * @returns {boolean} 常に false.
 */
const alwaysFalse = (string) => {
  return false
}


/**
 * 条件に合わないものを削除フラグに置き換える
 *
 * @param {Object} data - 検証対象のデータオブジェクト
 * @param {string} [data.market] - rakuten / yahoo / amazon
 * @param {string} [data.product_type] - ent / pro
 * @param {string} [data.cid_path] - カテゴリID
 * @param {string} [data.date_start] - 開始日
 * @param {string} [data.date_end] - 終了日
 * @param {number} [data.price_start] - 最低価格
 * @param {number} [data.price_end] - 最高価格
 * @param {string} [data.maker_title] - メーカー名
 * @param {string} [data.shop_title] - ショップ名
 * @param {string} [data.unique_shop_code] - ショップコード。
 * @param {string} [data.brand_title] - ブランド名
 * @param {string} [data.brand_id] - ブランドID
 * @param {string} [data.gender] - 性別
 * @param {string} [data.calculation] - アルゴリズム（不使用）
 * @param {string} [data.genre_name] - カテゴリ名
 * @param {string} [data.storeCalculation] - アルゴリズム
 * @returns {Object} 検証後のデータオブジェクト
 */
export const checkLoadDataUtil = (data) => {
  const names = [
    { name: 'market',           func: isMarketValid },
    { name: 'product_type',     func: isEnt },
    { name: 'cid_path',         func: isCidPath },
    { name: 'date_start',       func: isNewestOrEmpty },
    { name: 'date_end',         func: isNewestOrEmpty },
    { name: 'price_start',      func: isNumeric },
    { name: 'price_end',        func: isNumeric },
    { name: 'maker_title',      func: isNotEmpty },
    { name: 'shop_title',       func: isNotEmpty },
    { name: 'unique_shop_code', func: isShopCode },
    { name: 'brand_title',      func: isNotEmpty },
    { name: 'brand_id',         func: isNotEmpty },
    { name: 'gender',           func: isNotEmpty },
    { name: 'calculation',      func: alwaysFalse },
    { name: 'genre_name',       func: isNotEmpty },
    { name: 'storeCalculation', func: isNotEmpty },
  ]
  names.forEach(({ name, func }) => {
    if (!func(data[name])) {
      data[name] = FLAGS.DEL_FLAG
    }
  })

  if (data.date_start === FLAGS.NEWEST) {
    data.date_start = getNewestMonth();
  } else if (data.date_start === '') {
    data.date_start = FLAGS.DEL_FLAG
  }

  if (data.date_end === FLAGS.NEWEST) {
    data.date_end = getNewestMonth();
  } else if (data.date_end === '') {
    data.date_end = FLAGS.DEL_FLAG
  }

  return data
}


// TODO: ルールどおりに修正する
/**
 * 条件に合わないものを削除フラグに置き換える
 *
 * calculation: "delete"
 * cid_path: "delete"
 * has_ads: ""
 * has_inventory: ""
 * item_keyword_cut: ""
 * item_keyword_like: ""
 * jan: ""
 * last_30_sales_end: ""
 * last_30_sales_start: ""
 * market: "rakuten"
 * price_end: ""
 * price_start: ""
 * product_type: "delete"
 * review_num_end: ""
 * review_num_start: ""
 * shop_keyword_cut: ""
 * shop_keyword_like: ""
 * storeCalculation: "v2"
 * tag_keyword_like: ""
 * unique_shop_code: "delete"
 */
export const checkSearchConditionLoadDataUtil = (data) => {
  const names = [
    // TODO: ルールどおりに修正する
    { name: 'calculation', func: alwaysFalse},
    { name: 'cid_path',         func: isCidPath },
    { name: 'market',           func: isMarketValid },
    { name: 'has_ads', },
    { name: 'has_inventory', },
    { name: 'item_keyword_cut', },
    { name: 'item_keyword_like', },
    { name: 'jan', },
    { name: 'last_30_sales_end', },
    { name: 'last_30_sales_start', },
    { name: 'price_start',      func: isNumeric },
    { name: 'price_end',        func: isNumeric },
    { name: 'review_num_end', },
    { name: 'review_num_start', },
    { name: 'shop_keyword_cut', },
    { name: 'shop_keyword_like', },
    { name: 'storeCalculation', },
    { name: 'tag_keyword_like', },
    { name: 'unique_shop_code', },
    // { name: 'product_type',     func: isEnt },
    // { name: 'date_start',       func: isNewestOrEmpty },
    // { name: 'date_end',         func: isNewestOrEmpty },

    // { name: 'maker_title',      func: isNotEmpty },
    // { name: 'shop_title',       func: isNotEmpty },
    // { name: 'unique_shop_code', func: isShopCode },
    // { name: 'brand_title',      func: isNotEmpty },
    // { name: 'brand_id',         func: isNotEmpty },
    // { name: 'gender',           func: isNotEmpty },
    // { name: 'calculation',      func: alwaysFalse },
    // { name: 'genre_name',       func: isNotEmpty },
    // { name: 'storeCalculation', func: isNotEmpty },
  ]
  names.forEach(({ name, func }) => {
    if (!func(data[name])) {
      data[name] = FLAGS.DEL_FLAG
    }
  })

  if (data.date_start === FLAGS.NEWEST) {
    data.date_start = getNewestMonth();
  } else if (data.date_start === '') {
    data.date_start = FLAGS.DEL_FLAG
  }

  if (data.date_end === FLAGS.NEWEST) {
    data.date_end = getNewestMonth();
  } else if (data.date_end === '') {
    data.date_end = FLAGS.DEL_FLAG
  }

  return data
}


/**
 * 条件オブジェクトを更新する。
 *
 * @param {Object} condition - 検索条件
 * @param {Object} saveData - 特定のセーブデータ
 * @returns {Object} 更新された条件。
 */
export const updateConditionUtil = (condition, saveData) => {
  const items = [
    'market',
    'product_type',
    'cid_path',
    'date_start',
    'date_end',
    'price_start',
    'price_end',
    'maker_title',
    'shop_title',
    'unique_shop_code',
    'brand_title',
    'brand_id',
    'gender',
    'calculation',
    'storeCalculation'
  ]

  const data = condition
  items.forEach((item) => {
    if (saveData[item] === FLAGS.DEL_FLAG) {
      delete data[item]
    } else {
      data[item] = saveData[item]
    }
  })

  return data
}


/**
 * 条件に書き込まれた DEL_FLAG を消す
 *
 * @param {Object} saveData - 特定のセーブデータ
 * @returns {Object} 間引かれたセーブデータ。
 */
export const normalizeData = (saveData) => {
  const items = [
    'market',
    'product_type',
    'cid_path',
    'date_start',
    'date_end',
    'price_start',
    'price_end',
    'maker_title',
    'shop_title',
    'unique_shop_code',
    'brand_title',
    'brand_id',
    'gender',
    'calculation',
    'storeCalculation'
  ]
  items.forEach((item) => {
    if (saveData[item] === FLAGS.DEL_FLAG) {
      delete saveData[item]
    }
  })
  return saveData
}


/**
 * 共有URLを作成する
 * @param {Object} saveDatas
 * @param {string} ?Cpage=rakuten&saveData=xxxx...
 */
export const publishSharedUrlUtil = (saveDatas, market, path) => {
  let cPage
  if (market === MALL.Rakuten) {
    cPage = MALL.Rakuten
  } else if (market === MALL.Yahoo) {
    cPage = MALL.Yahoo
  } else if (market === MALL.Amazon) {
    cPage = 'amazon'
  }

  try {
    // 圧縮
    const flatten = flattenObjectArray(saveDatas)
    const stringSaveDatas = JSON.stringify(flatten)
    const encodedSaveDatas = encodeURIComponent(stringSaveDatas)
    const compressedData = LZString.compressToEncodedURIComponent(encodedSaveDatas)
    // URL作成
    const urlPath =  `${process.env.BASEURL}${path}`
    const query = `?Cpage=${cPage}&saveData=${compressedData}`

    const decompressedData = LZString.decompressFromEncodedURIComponent(compressedData)
    if(!decompressedData) {
      throw new Error('生成されたURLの形式が正しくありません')
    }
    return `${urlPath}${query}`
  } catch (e){
    throw new Error(e)
  }
}

/**
 * オブジェクトの配列をフラットな配列に変換する関数
 *
 * @param {Array<Object>} objArray - フラット化するオブジェクトの配列
 * @param {Object} objArray[].saveData - 各オブジェクトのsaveDataプロパティ
 * @param {Date} objArray[].createdAt - 作成日時
 * @param {string} objArray[].title - タイトル
 * @param {string} objArray[].saveData.cid_path - カテゴリID
 * @param {Date} objArray[].saveData.date_end - 終了日時
 * @param {Date} objArray[].saveData.date_start - 開始日時
 * @param {string} objArray[].saveData.gender - 性別
 * @param {string} objArray[].saveData.market - 市場
 * @param {string} objArray[].saveData.product_type - 製品タイプ
 * @param {number} objArray[].saveData.storeCalculation - 店舗計算
 * @param {string} objArray[].categoryName - カテゴリ名
 * @returns {Array<Array>} フラット化された配列
 */
export const flattenObjectArray = (objArray) => {
  return objArray.map(item => [
    item.createdAt, // item[0]
    item.saveData.cid_path, // item[1]
    item.saveData.date_end, // item[2]
    item.saveData.date_start, // item[3]
    item.saveData.gender, // item[4]
    item.saveData.market, // item[5]
    item.saveData.product_type, // item[6]
    item.saveData.storeCalculation, // item[7]
    item.saveData.maker_title, // item[8]
    item.saveData.brand_id, // item[9]
    item.saveData.brand_title, // item[10]
    item.saveData.shop_title, // item[11]
    item.saveData.price_start, // item[12]
    item.saveData.price_end, // item[13]
    item.title, // item[14]
    item.categoryName // item[15]
  ])
}

/**
 * 配列をオブジェクトに変換する関数
 *
 * @param {Array} arr - 変換するための入力配列。各要素は配列であり、それぞれ以下の構造を持つ:
 *   [createdAt, date_end, date_start, gender, market, product_type, storeCalculation, title]
 *
 * @returns {Array<Object>} 変換されたオブジェクトの配列。各オブジェクトは以下の構造を持つ:
 *   {
 *     createdAt: 0,
 *     description: String - 説明,
 *     saveData: {
 *       cid_path: 1
 *       date_end: 2,
 *       date_start: 3,
 *       gender: 4,
 *       market: 5,
 *       product_type: 6,
 *       storeCalculation:7,
 *       maker_title: 8
 *       brand_id: 9
 *       brand_title: 10
 *       shop_title: 11
 *       price_start: 12
 *       price_end: 13
 *     },
 *     title: 14,
 *     categoryName: 15
 *   }
 */
export const arrayToObject = (arr) => {
  return arr.map(item => ({
    createdAt: item[0] != null ? item[0] : FLAGS.DEL_FLAG,
    description: "",
    saveData: {
      cid_path: item[1] != null ? item[1] : FLAGS.DEL_FLAG,
      date_end: item[2] != null ? item[2] : FLAGS.DEL_FLAG,
      date_start: item[3] != null ? item[3] : FLAGS.DEL_FLAG,
      gender: item[4] != null ? item[4] : FLAGS.DEL_FLAG,
      market: item[5] != null ? item[5] : FLAGS.DEL_FLAG,
      product_type: item[6] != null ? item[6] : FLAGS.DEL_FLAG,
      storeCalculation: item[7] !== null ? item[7] : FLAGS.DEL_FLAG,
      maker_title: item[8] != null ? item[8] : FLAGS.DEL_FLAG,
      brand_id: item[9] != null ? item[9] : FLAGS.DEL_FLAG,
      brand_title: item[10] != null ? item[10] : FLAGS.DEL_FLAG,
      shop_title: item[11] != null ? item[11] : FLAGS.DEL_FLAG,
      price_start: item[12] != null ? item[12] : FLAGS.DEL_FLAG,
      price_end: item[13] != null ? item[13] : FLAGS.DEL_FLAG
    },
    title: item[14] != null ? item[14] : FLAGS.DEL_FLAG,
    categoryName: item[15] != null ? item[15] : FLAGS.DEL_FLAG
  }))
}

/**
 * 商品情報を基に説明文を生成する関数。
 *
 * @param {Object} obj - 説明文なし検索条件
 * @return {Object} 説明文入り検索条件
 */
export const generateDescriptionFromSharedUrlUtil = async (obj, treeOption) => {

  // 性別を返す
  const genderText = (gen) => {
    const PREFIX = UI_TEXT.Gender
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

  // 最新月 or yyyy-mm を返す
  const checkNewest = (month) => {
    const newest = getNewestMonth()
    if (month === newest) {
      return UI_TEXT.NewestMonth
    } else {
      return month
    }
  }

  const removeLv2AndBelow = (str) => {
    // 1つ目
    const firstAtIndex = str.indexOf('@')
    if (firstAtIndex === -1) {
        return [str, false]
    }
    // 2つ目
    const secondAtIndex = str.indexOf('@', firstAtIndex + 1)
    if (secondAtIndex === -1) {
        return [str, false]
    }
    // 3つ目
    const thirdAtIndex = str.indexOf('@', secondAtIndex + 1)
    const hasLv2 = thirdAtIndex !== -1
    // 4つ目
    const forthAtIndex = str.indexOf('@', thirdAtIndex + 1)
    const hasLv3 = forthAtIndex !== -1
    return [str.substring(0, secondAtIndex + 1), hasLv2, hasLv3]
  }

  // categoryName を返す
  const genreText = async (cidPath, treeOption) => {
    let title = null
    const [Lv1CidPath, hasLv2, hasLv3 ] = removeLv2AndBelow(cidPath)
    treeOption.forEach(item => {
      if (item.cid_path === Lv1CidPath && hasLv3) {
        title = `${item.title} > Lv2階層 > Lv3階層`
      } else if (item.cid_path === Lv1CidPath  && hasLv2) {
        title = `${item.title} > Lv2階層`
      } else if (item.cid_path === Lv1CidPath) {
        title = item.title
      }
    })
    return `${title}/`
  }

  // 各saveData の内容から説明文を作成する
  obj.forEach(async (item) => {
    const { saveData, categoryName } = item;
    // eslint-disable-next-line camelcase
    const { cid_path, date_end, date_start, gender, market, storeCalculation, maker_title, brand_title, shop_title, price_start, price_end } = saveData
    const genre = categoryName || await genreText(cid_path, treeOption)
    // eslint-disable-next-line camelcase
    const dateStart = date_start !== FLAGS.DEL_FLAG ? `${checkNewest(date_start)}` : ''
    // eslint-disable-next-line camelcase
    const dateEnd = date_end !== FLAGS.DEL_FLAG ? `${checkNewest(date_end)}` : ''
    const date = `${dateStart}~${dateEnd}/`
    // eslint-disable-next-line camelcase
    const maker = maker_title !== FLAGS.DEL_FLAG ? `${maker_title}/` : ''
    // eslint-disable-next-line camelcase
    const brand = brand_title !== FLAGS.DEL_FLAG ? `${brand_title}/` : ''
    // eslint-disable-next-line camelcase
    const shop = shop_title !== FLAGS.DEL_FLAG ? `${shop_title}/` : ''
    // eslint-disable-next-line camelcase
    const priceStart = price_start !== FLAGS.DEL_FLAG ? `¥${price_start}` : '¥0'
    // eslint-disable-next-line camelcase
    const priceEnd = price_end !== FLAGS.DEL_FLAG ? `¥${price_end}` : ''
    const price = `${priceStart}~${priceEnd}/`
    const genderResult = genderText(gender)
    const storeCalculationText = getStoreCalc(market, storeCalculation)
    item.description = genre + date + maker + brand + shop + price + genderResult + storeCalculationText
  })
  return obj
}

/**
 * 提供された圧縮データをURLから取得し、デコードおよび解凍して返します。
 *
 * @param {string} compressedData - URLエンコードされた圧縮データ。
 * @param {Object} treeOption - cid_path と title が含まれるオブジェクト
 * @returns {Object|Array} JSON
 * @throws {Error} データが無効な形式の場合、または解凍/解析中にエラーが発生した場合。
 */
export const getSaveDataFromSharedUrlUtil = async (compressedData, treeOption) => {
  try {
    const decompressedData = LZString.decompressFromEncodedURIComponent(compressedData)
    const decodedData = decodeURIComponent(decompressedData)
    const parsedData = JSON.parse(decodedData)
    const associativeArray = arrayToObject(parsedData)

    // 不正Parameter に 削除Flag を立てる
    const flaggedData= []
    associativeArray.forEach((saveData) => {
      flaggedData.push(checkLoadDataUtil(saveData))
    })

    // 削除Flag が経っていたら Keyごと削除する
    const normalizedData = []
    flaggedData.forEach((saveData) => {
      normalizedData.push(normalizeData(saveData))
    })

    // 説明文追加
    const withDescriptionData = await generateDescriptionFromSharedUrlUtil(normalizedData, treeOption)

    // newDatas を返す
    if (withDescriptionData !== null && (Array.isArray(withDescriptionData) || typeof withDescriptionData === 'object')) {
      return withDescriptionData
    } else {
      throw new Error('URLの形式が正しくありません')
    }
  } catch (e) {
    throw new Error(e)
  }
}


/**
 * 新しいセーブデータかどうかを返す
 * @returns {boolean}
 */
export const isNewSaveData = (url, previous) => {
  const urlDate = new Date(url)
  const previousDate = new Date(previous)
  return urlDate > previousDate
}

/**
 * 最新の createdAt を返します。
 * @returns {string|boolean}
 */
export const getLatestCreatedAt = (data) => {
  // 日付が返せない場合はfalse
  if (!data) {
    return false
  }
  if (data.length === 0 || data.some(item => !item.createdAt)) {
    return false;
  }
  // 最新日付を返す
  return data.reduce((latest, current) => {
    return new Date(current.createdAt) > new Date(latest.createdAt) ? current : latest;
  })
}

/**
 * 配列データをマージします。
 *
 * @param {Array<Object>} url
 * @param {Array<Object>} previous - 以前のデータの配列
 * @returns {Array<Object>} マージされたデータの配列。最大50個
 */
export const mergeData = (url, previous) => {
  const map = new Map()

  previous.forEach((item) => {
    map.set(item.title, item)
  })

  url.forEach((item) => {
    map.set(item.title, item)
  })

  // Array.from() は反復可能オブジェクトから新しい配列を作成するメソッド
  const merged = Array.from(map.values())

  if (merged.length > 50) {
    return merged.slice(0, 50)
  }

  return merged
}


/**
 * 配列データをマージします。既に同じ名前があるものは上書きしません。
 *
 * @param {Array<Object>} url
 * @param {Array<Object>} previous - 以前のデータの配列
 * @returns {Array<Object>} マージされたデータの配列。最大50個
 */
export const mergeDataWithNoOverwrite = (url, previous) => {
  const map = new Map();

  previous.forEach((item) => {
    map.set(item.title, item)
  })

  url.forEach((item) => {
    if (!map.has(item.title)) {
      map.set(item.title, item)
    }
  })

  const merged = Array.from(map.values())

  if (merged.length > 50) {
    return merged.slice(0, 50)
  }

  return merged
}


/**
 * 検索条件を保存します。
 * 不要なプロパティをオブジェクトから削除します。
 *
 * @param {string} name - 検索条件の名前。
 * @param {string} description - 検索条件の説明。
 * @param {Object} condition - 検索条件
 * @param {Array} saveDatas - 保存されたデータの配列
 * @param {boolean} storeCalculation - アルゴリズム
 * @returns {Array<{
 *   market: string,
 *   product_type: string,
 *   cid_path: string,
 *   date_start: string,
 *   date_end: string,
 *   price_start: number,
 *   price_end: number,
 *   maker_title: string,
 *   shop_title: string,
 *   unique_shop_code: string,
 *   brand_title: string,
 *   brand_id: string,
 *   gender: string,
 *   calculation: string,
 *   storeCalculation: string
 * }>} - 更新されたデータの配列。
 */
export const saveSearchCondition = (name, description, condition, saveDatas, storeCalculation, categoryName) => {

  const myCondition = { ...condition }
  delete myCondition.cutType
  delete myCondition.defaultPrice
  delete myCondition.differ_num
  delete myCondition.differ_price
  delete myCondition.group_type
  delete myCondition.is_include_others
  delete myCondition.keyword
  delete myCondition.other_price
  delete myCondition.priceEnd
  delete myCondition.priceStart
  delete myCondition.price_segment_num
  delete myCondition.segment_type
  delete myCondition.show_num
  delete myCondition.show_type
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
 * ローカルストレージにデータを保存します。
 *
 * @param {Object} saveData - 保存するデータオブジェクト。
 * @param {string} market - 'rakuten', 'yahoo', 'amazon', その他
 */
export const syncLocalStorage = (saveData, market) => {
  let name
  if (market === 'rakuten') {
    name = LEFT_NAVI_CONDITION.Rakuten
  } else if (market === 'yahoo') {
    name = LEFT_NAVI_CONDITION.Yahoo
  } else if (market === 'amazon') {
    name = LEFT_NAVI_CONDITION.Amazon
  } else {
    name = LEFT_NAVI_CONDITION.Other
  }

  localStorage.setItem(name, JSON.stringify(saveData))
}


/**
 * ローカルストレージからデータを読み込みます。
 *
 * @param {string} market - 'rakuten', 'yahoo', 'amazon'
 * @return {Object|null} saveData or Null
 */
export const loadLocalStorage = (market) => {
  let name
  if (market === 'rakuten') {
    name = LEFT_NAVI_CONDITION.Rakuten
  } else if (market === 'yahoo') {
    name = LEFT_NAVI_CONDITION.Yahoo
  } else if (market === 'amazon') {
    name = LEFT_NAVI_CONDITION.Amazon
  } else {
    name = LEFT_NAVI_CONDITION.Other
  }
  const savedData = localStorage.getItem(name)
  if (savedData) {
    return JSON.parse(savedData)
  }

  return null
}


/**
 * 名前を生成する関数。
 *
 * @param {Array<Object>} items - SaveDataのリスト。`title`を持っている前提。
 * @param {string} [inputName] - 入力された名前。
 * @returns {string} 重複なく新しく生成された名前。
 */
export const generateName = (items, inputName) => {
  const name = inputName ?? '新規条件'
  let number = 1
  let newName = name

  while (
    // 重複している場合
    items.some((item) => item.title === newName)
  ) {
    // 新しい名前を生成
    number ++
    newName = `${name}${number}`
  }

  return newName
}


/**
 * 商品情報を基に説明文を生成する関数。
 *
 * @param {Array} items - 商品のリスト。
 * @param {Object} condition - 検索条件を含むオブジェクト。
 * @param {Array} breadCrumb - パンくずリストのタイトルを含むオブジェクトの配列
 * @return {string} 説明文
 */
export const createDescription = (condition, breadCrumb) => {

  // 性別を返す
  const genderText = () => {
    const PREFIX = UI_TEXT.Gender
    const gen = condition.gender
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
  const dateStart = condition.date_start ? `${checkNewest(condition.date_start)}` : ''
  const dateEnd = condition.date_end ? `${checkNewest(condition.date_end)}` : ''
  const date = `${dateStart}~${dateEnd}/`
  const maker = condition.maker_title ? `${condition.maker_title}/` : ''
  const brand = condition.brand_title ? `${condition.brand_title}/` : ''
  const shop = condition.shop_title ? `${condition.shop_title}/` : ''
  const priceStart = condition.price_start ? `¥${condition.price_start}` : '¥0'
  const priceEnd = condition.price_end ? `¥${condition.price_end}` : ''
  const price = `${priceStart}~${priceEnd}/`
  const gender = genderText()
  let cPage
  if (condition.market === MALL.Rakuten) {
    cPage = MALL.Rakuten
  } else if (condition.market === MALL.Yahoo) {
    cPage = MALL.Yahoo
  } else if (condition.market === MALL.Amazon) {
    cPage = 'amazon'
  }
  const storeCalculation = store.state.example.calculation[cPage] || ''
  const storeCalculationText = getStoreCalc(condition.market, storeCalculation)

  return [
    genre + date + maker + brand + shop + price + gender + storeCalculationText, // description
    genre // categoryName
  ]
}


/**
 * 特定の市場と計算方法に基づいて、適切な計算結果の文字列を返します。
 *
 * @param {string} market - 市場の名前。MALL.Rakuten、MALL.Yahoo、MALL.Amazonのいずれか。
 * @param {string} calculation - 計算方法。'v1', 'v2', 'v3', 'v4' など。
 * @returns {string} 計算結果の文字列。
 */
export const getStoreCalc = (market, calculation) => {
  let cPage
  if (market === MALL.Rakuten) {
    cPage = MALL.Rakuten
  } else if (market === MALL.Yahoo) {
    cPage = MALL.Yahoo
  } else if (market === MALL.Amazon) {
    cPage = 'amazon'
  }
  const storeCalculation = calculation || ''
  if (storeCalculation) {
    if (cPage === MALL.Rakuten) {
      if (storeCalculation === 'v2') {
        return `${UI_TEXT.Algorism}${UI_TEXT.RakutenV2}`
      } else if (storeCalculation === 'v3') {
        return `${UI_TEXT.Algorism}${UI_TEXT.RakutenV3}`
      } else {
        return `${UI_TEXT.Algorism}(${storeCalculation})`
      }
    } else if (cPage === MALL.Yahoo) {
      if (storeCalculation === 'v2') {
        return `${UI_TEXT.Algorism}${UI_TEXT.YahooV2}`
      } else if (storeCalculation === 'v3') {
        return `${UI_TEXT.Algorism}${UI_TEXT.YahooV3}`
      } else {
        return `${UI_TEXT.Algorism}(${storeCalculation})`
      }
    } else if (cPage === 'amazon') {
      if ( storeCalculation === 'v1') {
        return `${UI_TEXT.Algorism}${UI_TEXT.AmazonV1}`
      } else if ( storeCalculation === 'v2') {
        return `${UI_TEXT.Algorism}${UI_TEXT.AmazonV2}`
      } else if ( storeCalculation === 'v3') {
        return `${UI_TEXT.Algorism}${UI_TEXT.AmazonV3}`
      } else if (storeCalculation === 'v4') {
        return `${UI_TEXT.Algorism}${UI_TEXT.AmazonV4}`
      } else {
        return `${UI_TEXT.Algorism}(${storeCalculation})`
      }
    }
  } else {
    return `${UI_TEXT.UnKnownAlgorism}`
  }
}
