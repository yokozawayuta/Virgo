function clearNintLocalStorage() {
  // localStorage.removeItem('-htua')
  // localStorage.removeItem('shop-DateRange')
  // localStorage.removeItem('rakuten-stat-DateRange')
  // localStorage.removeItem('yahoo-stat-DateRange')
  // localStorage.removeItem('amazon-stat-DateRange')
  // localStorage.removeItem('-version')

  // localStorage.removeItem('rakutenproSearchCondition')
  // localStorage.removeItem('rakutenentSearchCondition')
  // localStorage.removeItem('yahooproSearchCondition')
  // localStorage.removeItem('yahooentSearchCondition')
  // localStorage.removeItem('amazonproSearchCondition')
  // localStorage.removeItem('amazonentSearchCondition')
  const keyWordList = localStorage.getItem('keyWordList')
  localStorage.clear()
  localStorage.setItem('keyWordList', keyWordList)
}
export { clearNintLocalStorage }
