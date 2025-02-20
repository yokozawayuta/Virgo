import { $t } from 'src/boot/i18n'
import store from 'src/store/index.js'
import { today, getNewestMonth, getStoreCalc } from 'src/util'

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

// TODO: params じゃなくて params
export const saveSearchItemCondition = (name, description, params, saveDatas, storeCalculation, categoryName) => {
  // console.log(params)
  const myCondition = { ...params }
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
  // console.log(name)
  // const savedData = []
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
  // TODO: 一時停止用：後で消す
  // alert("!!!")
  localStorage.setItem(name, JSON.stringify(saveData))
}


/**
 * 商品情報を基に説明文を生成する関数。
 *
 * @param {Array} items - 商品のリスト。
 * @param {Object} params - 検索条件を含むオブジェクト。
 * @param {Array} breadCrumb - パンくずリストのタイトルを含むオブジェクトの配列
 * @return {string} 説明文
 */
export const createSearchItemDescription = (params, breadCrumb) => {

  // TODO: params
  console.log(params)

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
