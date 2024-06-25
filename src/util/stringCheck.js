const ENT = 'ent'
const MALL = {
  Rakuten: 'rakuten',
  Yahoo: 'yahoo',
  Amazon: 'amazon'
}
const NEWEST = 'newest'
const CID_PATTERN = /^[1-3].*@$/
const SHOP_CODE_PATTERN = /^[1-3]#:@/

export const isMarketValid = (market) => {
  return [MALL.Rakuten, MALL.Yahoo, MALL.Amazon].includes(market)
}

export const isEnt = (string) => {
  return string === ENT
}

export const isNotEmpty = (string) => {
  return string !== ''
}

export const isNewestOrEmpty = (string) => {
  return string !== NEWEST && string !== ''
}

export const isCidPath = (cidPath) => {
  return CID_PATTERN.test(cidPath)
}

export const isShopCode = (shopCode) => {
  return SHOP_CODE_PATTERN.test(shopCode)
}

export const isNumeric = (string) => {
  return !isNaN(Number(string))
}

export const alwaysFalse = (string) => {
  return false
}
