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

const isNotUndefined = (string) => {
  return typeof string !== 'undefined';
}

const isString = (string) => {
  return typeof string === 'string';
}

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
      delete saveData[item]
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

export const updateSearchConditionAmazonUtil = (params, saveData) => {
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
    'brand',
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
      delete saveData[item]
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
