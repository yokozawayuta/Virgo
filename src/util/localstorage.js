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
  // statEnt left-navigation
  const RakutenStatEntLeftNaviCondition = localStorage.getItem('RakutenStatEntLeftNaviCondition')
  const YahooStatEntLeftNaviCondition = localStorage.getItem('YahooStatEntLeftNaviCondition')
  const AmazonStatEntLeftNaviCondition = localStorage.getItem('AmazonStatEntLeftNaviCondition')

  clearLocalStorageExceptAdmin()
  localStorage.setItem('keyWordList', keyWordList)
  if (readList === null || readList === 'null') {
    localStorage.setItem('readList', JSON.stringify({}))
  } else {
    localStorage.setItem('readList', readList)
  }
  // statEnt left-navidation
  if ( RakutenStatEntLeftNaviCondition !== null) {
    localStorage.setItem('RakutenStatEntLeftNaviCondition', RakutenStatEntLeftNaviCondition)
  }
  if ( YahooStatEntLeftNaviCondition !== null) {
    localStorage.setItem('YahooStatEntLeftNaviCondition', YahooStatEntLeftNaviCondition)
  }
  if ( AmazonStatEntLeftNaviCondition !== null) {
    localStorage.setItem('AmazonStatEntLeftNaviCondition', AmazonStatEntLeftNaviCondition)
  }
}

function clearLocalStorageExceptAdmin() {
  const adminAuth = localStorage.getItem('-htua-nimda')
  const adminVersion = localStorage.getItem('-adminauthVersion')

  const bannerClosedItems = {}
  Object.keys(localStorage).forEach((key) => {
    if (key.indexOf('nint_banner_closed_') === 0) {
      bannerClosedItems[key] = localStorage.getItem(key)
    }
  })

  localStorage.clear()

  if (adminAuth) {
    localStorage.setItem('-htua-nimda', adminAuth)
  }
  if (adminVersion) {
    localStorage.setItem('-adminauthVersion', adminVersion)
  }

  Object.keys(bannerClosedItems).forEach((key) => {
    localStorage.setItem(key, bannerClosedItems[key])
  })
}

export { clearNintLocalStorage, clearLocalStorageExceptReadItem }
