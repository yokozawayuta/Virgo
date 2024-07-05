import { getNewestMonth, today } from 'src/util'

const ENT = 'ent'
const MALL = {
  Rakuten: 'rakuten',
  Yahoo: 'yahoo',
  Amazon: 'amazon'
}
const FLAGS = {
  DEL_FLAG: 'delete',
  NEWEST: 'newest'
}

const CID_PATTERN = /^[1-3].*@$/
const SHOP_CODE_PATTERN = /^[1-3]#:@/

const isMarketValid = (market) => {
  return [MALL.Rakuten, MALL.Yahoo, MALL.Amazon].includes(market)
}

const isEnt = (string) => {
  return string === ENT
}

const isNotEmpty = (string) => {
  return string !== ''
}

const isNewestOrEmpty = (string) => {
  return string !== FLAGS.NEWEST && string !== ''
}

const isCidPath = (cidPath) => {
  return CID_PATTERN.test(cidPath)
}

const isShopCode = (shopCode) => {
  return SHOP_CODE_PATTERN.test(shopCode)
}

const isNumeric = (string) => {
  return !isNaN(Number(string))
}

const alwaysFalse = (string) => {
  return false
}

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
    'calculation'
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

export const publishSharedUrlUtil = (saveData, market) => {
  // TODO: URL作成
  const hashedSaveData = btoa(encodeURIComponent(JSON.stringify(saveData)))
  const domain = 'https://ec.nint.jp'
  const path = '/v/statEnt'
  const query = `?Cpage=${market}&saveData=${hashedSaveData}`
  console.log(`publishSharedURL=${domain}${path}${query}`)
}

export const saveSearchCondition = (name, description, condition, saveDatas) => {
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

  const newData = {
    title: name,
    description,
    createdAt: today(),
    saveData: condition
  }
  const updatedData = [...saveDatas, newData]
  return updatedData
}

export const syncLocalStorage = (saveData) => {
  const name = 'test'
  localStorage.setItem(name, JSON.stringify(saveData))
}

export const generateName = (items, inputName) => {
  const name = inputName ?? '新規条件'
  let number = 2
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
