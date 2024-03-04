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

function clearLocalStorageExceptReadItem() {
  const keyWordList = localStorage.getItem('keyWordList')
  const readList = localStorage.getItem('readList')
  localStorage.clear()
  localStorage.setItem('keyWordList', keyWordList)
  if (readList === null || readList === 'null') {
    localStorage.setItem('readList', JSON.stringify({}))
  } else {
    localStorage.setItem('readList', readList)
  }
}

export { clearNintLocalStorage, clearLocalStorageExceptReadItem }
