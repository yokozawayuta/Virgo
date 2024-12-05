import { $t } from 'src/boot/i18n'
/**
 * string To camel case
 * @param {string} str
 * @returns string
 */
export const toCamelize = function (str) {
  return str.replace(/\b\w/g, function (char) {
    return char.toUpperCase()
  })
}

/**
* stringかstringの配列をstringに統一する
* @param {string | string[]} value
* @returns string
*/
export const arrayToString = (value) => {
  return Array.isArray(value) ? value.join() : value
}

/**
 * 分析名を返す
 * @param {string} market
 * @returns {string} 市場が 'rakuten' または 'yahoo' の場合は '$itemAnalysis'、それ以外の場合は '$asinAnalysis'）
 */
export const itemAnalysisName = (market) => {
  if (market === 'rakuten' || market === 'yahoo') {
    return $t('$itemAnalysis')
  } else {
    return $t('$asinAnalysis')
  }
}

/**
 * 指定されたパスに基づいて、セレクタのラベルを返します
 *
 * 指定されたパスが 'plan', 'attributeAll', または 'dashboard' の場合、
 * 文字列 'All' を返します。それ以外の場合は、マーケット名をキャメルケースに変換して返します。
 *
 * @param {string} market - マーケット名。
 * @param {string} path - パスの名前。
 * @returns {string} - セレクタ用のラベル。
 */
const getMallSelectorLabel = (market, path) => {
  if (
    path === 'plan' ||
    path === 'attributeAll' ||
    path === 'dashboard'
  ) {
    return 'All'
  } else {
    return toCamelize(market)
  }
}

/**
 * 指定された mall と path に基づいてグローバルナビゲーションのラベルを取得します。
 *
 * @param {string} market - 例： 'rakuten', 'yahoo', 'amazon'。
 * @param {string} path - 例： 'item'。
 * @returns {string} グローバルナビゲーションのラベル。
 */
const getGlobalNavigationLabel = (market, path) => {
  if (path === 'item' && (market === 'rakuten' || market === 'yahoo')) {
    return $t('$itemAnalysis')
  } else if(path === 'item' && market === 'amazon') {
    return $t('$asinAnalysis')
  } else {
    return globalNavigationMap[path]
  }
}

/**
 * パンくずリストのユーティリティ関数を提供します。
 * @returns {Object} getLv1, getLv2, getLv3, getBreadcrumb 関数を持つオブジェクト
 */
export const breadcrumbUtils = () => {
  /**
   * モールを取得します。
   * @param {string} market - 市場名
   * @param {string} path - パス
   * @returns {string} モール
   */
  const getLv1 = (market, path) => {
    return getMallSelectorLabel(market, path)
  }

  /**
   * グローバルナビを取得します。
   * @param {string} market - 市場名
   * @param {string} path - パス
   * @returns {string} 機能名
   */
  const getLv2 = (market, path) => {
    return getGlobalNavigationLabel(market, path)
  }

  /**
   * タブを取得します。
   * @param {string} global - 商品分析
   * @param {string} tab - 商品検索
   * @param {Object} query - Cpage=rakuten
   * @returns {string} タブ名
   */
  const getLv3 = (global, tab, query) => {
    let path2
    if (global ==='statPro' && query.type) {
      path2 = `type${query.type}`
    } else if (global ==='statEnt' && query.type) {
      path2 = `type${query.type}`
    } else if (global ==='shop' && tab === 'itemListTrack' && query.type) {
      path2 = `type${query.type}`
    } else if (global ==='item' && tab === 'itemListTrack' && query.type) {
      path2 = `type${query.type}`
    } else if (!tab) {
      path2 = 'index'
    } else {
      path2 = tab
    }

    return tabMap[global][path2]
  }

  /**
   * パンくずリストを3つ目まで、作成します。
   * （例）：Rakuten > 商品分析 > フォルダ一覧
   *
   * @param {string} market - rakuten
   * @param {Array} path - [item, detail]
   * @param {Object} query - route.query
   * @returns {Array} パンくずリストの配列
   */
  const getBreadcrumb = (market, path, query) => {
    const breadcrumb = []
    if (market) {
      breadcrumb.push({
        label: getLv1(market, path[0]),
        link: {
          name: 'mall',
          path: '/',
          query: {
            Cpage: market
          },
        }
      })
    }
    if (path[0]) {
      breadcrumb.push({
        label: getLv2(market, path[0]),
        link: {
          name: 'analysis',
          path: `/${path[0]}/`,
          query: {
            Cpage: market
          },
        }
      })
    }
    if (path[1]) {
      breadcrumb.push({
        label: getLv3(path[0], path[1], query),
        link: {
          name: 'tab',
          path: `/${path[0]}${path[1] ? '/'+path[1] : ''}`,
          query,
        }
      })
    }
    return breadcrumb
  }

  return {
    getLv1,
    getLv2,
    getLv3,
    getBreadcrumb
  }
}

// グローバルナビゲーションのラベル
const globalNavigationMap = {
  rank: $t('$naviRank'),
  dashboard: $t('$naviDashboard'),
  statPro: $t('$naviStatPro'),
  statEnt: $t('$naviStatEnt'),
  attributeAll: $t('$naviAttributeAll'),
  growth: $t('$naviGrowth'),
  seo: $t('$naviSeo'),
  shop: $t('$naviShop'),
  marketing: $t('naviMarketing'),
  notification: $t('$naviNotification'),
  personal: $t('$naviPersonal'),
  plan: $t('$naviPlan'),
  news: $t('$naviNews')
}

// タブの名前
const tabMap = {
  rank: {
    index: $t('$tabRank.index'),
    search: $t('$tabRank.search'),
  },
  dashboard: {
    index: $t('$tabDashboard.index'),
    addchart: $t('$tabDashboard.addchart'),
    'my-shop': $t('$tabDashboard.my-shop'),
  },
  statPro: {
    index: $t('$tabStatPro.index'),
    type5: $t('$tabStatPro.type5'),
    type4: $t('$tabStatPro.type4'),
  },
  statEnt: {
    index: $t('$tabStatEnt.index'),
    type2: $t('$tabStatEnt.type2'),
    type7: $t('$tabStatEnt.type7'),
    type3: $t('$tabStatEnt.type3'),
    type5: $t('$tabStatEnt.type5'),
    type4: $t('$tabStatEnt.type4'),
  },
  attributeAll: {
    index: $t('$tabAttributeAll.index'),
    type3: $t('$tabAttributeAll.type3'),
  },
  growth: {
    maker: $t('$tabGrowth.maker'),
    shop: $t('$tabGrowth.shop'),
  },
  seo: {
    index: $t('$tabSeo.index'),
    'tracked-items': $t('$tabSeo.tracked-items'),
    search: $t('$tabSeo.search'),
    sales: $t('$tabSeo.sales'),
    'keyword-register': $t('$tabSeo.keywordRegister'),
  },
  shop: {
    list: $t('$tabShop.list'),
    search: $t('$tabShop.search'),
    typeprice: $t('$tabShop.typeprice'),
    typetitle: $t('$tabShop.typetitle'),
    itemList: $t('$tabShop.itemList'),
    trend: $t('$tabShop.trend'),
    shopTrack: $t('$tabShop.shopTrack'),
    detail: $t('$tabShop.detail'),
    salesTotal: $t('$tabShop.salesTotal'),
    category: $t('$tabShop.category'),
    compare: $t('$tabShop.compare'),
  },
  marketing: {
    list: $t('$tabMarketing.list'),
    itemList: $t('$tabMarketing.itemList'),
    adAnalysis: $t('$tabMarketing.adAnalysis'),
    ad: $t('$tabMarketing.ad'),
  },
  item: {
    catalogList: $t('$tabItem.catalogList'),
    search: $t('$tabItem.search'),
    itemList: $t('$tabItem.itemList'),
    typeprice: $t('$tabItem.typeprice'),
    typetitle: $t('$tabItem.typetitle'),
    detail: $t('$tabItem.detail'),
    trackFromDetail: $t('$tabItem.trackFromDetail'),
    trend: $t('$tabItem.trend'),
    track: $t('$tabItem.track'),
    compareItem: $t('$tabItem.compareItem'),
  },
  notification: {
    log: $t('$tabNotification.log'),
    item: $t('$tabNotification.item'),
    setting: $t('$tabNotification.setting'),
  },
  personal: {
    information: $t('$tabPersonal.information'),
    password: $t('$tabPersonal.password'),
    priceSimulation: $t('$tabPersonal.priceSimulation'),
  },
  news: {
    notice: $t('$tabNews.notice'),
  }
}

// 第3階層のタブの名前
export const lv3Map = {
  shop: {
    compare: {
      shopTrend: $t('$tabShop.compareShopTrend'),
      category: $t('$tabShop.compareCategory'),
      strategy: $t('$tabShop.compareStrategy'),
      shopItems: $t('$tabShop.compareShopItems'),
    }
  },
  marketing: {
    item: {
      adList: $t('$tabMarketing.itemAdList'),
      adAnalysis: $t('$tabMarketing.itemAdAnalysis'),
      track: $t('$tabMarketing.itemTrack'),
    },
    ad: {
      itemList: $t('$tabMarketing.adItemList'),
      shopAdList: $t('$tabMarketing.adShopAdList'),
      itemAdList: $t('$tabMarketing.adItemAdList'),
      itemTrack: $t('$tabMarketing.adItemTrack'),
    }
  }
}
