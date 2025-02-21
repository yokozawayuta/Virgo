export const count = (state) => state.count
export const getCatalogInfo = (state) => state.catalogInfo
export const getShopDetailTime = (state) => state.shopDetailDayTime
export const getShopCategoryMonthTime = (state) => state.shopCategoryMonthTime
export const getSalesTotalTime = (state) => state.salesTotalTime

// 検索条件ダイアログ
export const getIsOpen = (state) => (index) => {
  return !state.openedRenameCondition.includes(index)
}
