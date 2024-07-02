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
  clearLocalStorageExceptAdmin()
  localStorage.setItem('keyWordList', keyWordList)
}

function clearLocalStorageExceptReadItem() {
  const keyWordList = localStorage.getItem('keyWordList')
  const readList = localStorage.getItem('readList')
  clearLocalStorageExceptAdmin()
  localStorage.setItem('keyWordList', keyWordList)
  if (readList === null || readList === 'null') {
    localStorage.setItem('readList', JSON.stringify({}))
  } else {
    localStorage.setItem('readList', readList)
  }
}

function clearLocalStorageExceptAdmin() {
  const adminAuth = localStorage.getItem('-htua-nimda')
  const adminVersion = localStorage.getItem('-adminauthVersion')
  localStorage.clear()
  if (adminAuth) {
    localStorage.setItem('-htua-nimda', adminAuth)
  }
  if (adminVersion) {
    localStorage.setItem('-adminauthVersion', adminVersion)
  }
}

export { clearNintLocalStorage, clearLocalStorageExceptReadItem }
