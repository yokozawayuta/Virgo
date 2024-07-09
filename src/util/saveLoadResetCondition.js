import { getNewestMonth, today } from 'src/util'

const ENT = 'ent'
const MALL = {
  Rakuten: 'rakuten',
  Yahoo: 'yahoo',
  Amazon: 'amazon',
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
 * 共有URLを作成する
 * @param {Object} saveDatas
 * @param {string} market
 */
export const publishSharedUrlUtil = (saveDatas, market) => {
  // TODO: URL作成
  const hashedSaveData = btoa(encodeURIComponent(JSON.stringify(saveDatas)))
  const domain = 'https://ec.nint.jp'
  const path = '/v/statEnt'
  const query = `?Cpage=${market}&saveData=${hashedSaveData}`
  console.log(`publishSharedURL=${domain}${path}${query}`)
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
export const saveSearchCondition = (name, description, condition, saveDatas, storeCalculation) => {
  delete condition.cutType
  delete condition.defaultPrice
  delete condition.differ_num
  delete condition.differ_price
  delete condition.group_type
  delete condition.is_include_others
  delete condition.keyword
  delete condition.other_price
  delete condition.priceEnd
  delete condition.priceStart
  delete condition.price_segment_num
  delete condition.segment_type
  delete condition.show_num
  delete condition.show_type
  delete condition.sort_type

  condition.storeCalculation = storeCalculation

  const newData = {
    title: name,
    description,
    createdAt: today(),
    saveData: condition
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
    const PREFIX = '性別：'
    const gen = condition.gender
    if (gen) {
      if ( gen === '0' ) {
        return `${PREFIX}指定なし`
      } else if ( gen === '1' ) {
        return `${PREFIX}女性`
      } else {
        return `${PREFIX}男性`
      }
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
    } else {
      return `${genreLv1}/`
    }
  }

  // 最新月 or yyyy-mm を返す
  const checkNewest = (month) => {
    const newest = getNewestMonth()
    if (month === newest) {
      return '最新月'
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

  return genre + date + maker + brand + shop + price + gender
}
