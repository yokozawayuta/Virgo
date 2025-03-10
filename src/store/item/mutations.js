export const increment = (state) => {
  state.count++
}
export const setNoticeItemLimit = (state, payload) => {
  state.limit = payload
}
export const setNoticeItemCount = (state, payload) => {
  state.count = payload
}
export const setCatalogInfo = (state, payload) => {
  state.catalogInfo = payload
}
export const setShopDetailDayTime = (state, payload) => {
  state.shopDetailDayTime = payload
}
export const setShopCategoryMonthTime = (state, payload) => {
  state.shopCategoryMonthTime = payload
}
export const setSalesTotalTime = (state, payload) => {
  state.salesTotalTime = payload
}

// 検索条件ダイアログ
export const setRenameCondition = (state, array) => {
  state.openedRenameCondition = array
}
