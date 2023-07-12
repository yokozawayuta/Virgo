import { $t } from 'src/boot/i18n'

export default () => {
  const path2linkName = {
    // shop
    '/shop/list': 'shopList', //
    '/shop/search': 'shopSearch', //
    '/shop/itemListTrack': 'itemListTrack', //
    '/shop/detail/itemList': 'itemList', //
    '/shop/detail/trend': 'trend', //
    '/shop/detail/shopTrack': 'shopTrack', //
    '/shop/detail/shopDetail': 'shopDetail', //
    '/shop/detail/salesTotal': 'salesTotal', //
    '/shop/detail/category': 'category', //
    '/shop/detail/topItemList': 'topItemList', //
    '/shop/detail/analysis': 'analysis', //
    '/shop/detail/trendDetail': 'trendDetail', //
    '/shop/compare/shopItems': 'shopItems', //
    '/shop/compare/shopTrend': 'shopTrend', //
    '/shop/compare/strategyCompare': 'strategyCompare', //
    '/shop/compare/categoryCompare': 'categoryCompare', //
    '/shop/marketing/analysisItemList': 'analysisItemList', //
    '/shop/marketing/analysisShopAd': 'analysisShopAd', //
    '/shop/marketing/analysisItemAd': 'analysisItemAd', //
    '/shop/marketing/marketTrack': 'marketTrack', //
    '/marketing/list': 'marketingList', //
    '/marketing/search': 'marketingSearch', //
    '/marketing/ads/itemAds': 'itemAds',
    '/marketing/ads/adsAnalysis': 'adsAnalysis',
    '/marketing/ads/itemAdd': 'itemAdd'
  }

  /**
   * 1.
   * If (the page has different kind of breadcrumbs){
   *    the corresponding value is a two-dimensional array
   * } else {
   *    the corresponding value is an array
   * }
   * 2.
   * '{xxx}' means xxx is a variable which will be found in breadcrumbParams
   */
  const _SHOPANDMARKETINGBC = [
    [
      { label: '{ market }', linkName: '', linkQuery: null, initAction: '' },
      {
        label: $t('$shop_search_21'),
        linkName: '',
        linkQuery: null,
        initAction: ''
      },
      {
        label: $t('$shop_search_22'),
        linkName: '',
        linkQuery: null,
        initAction: ''
      }
    ],
    [
      {
        label: '{ market }',
        linkName: '',
        linkQuery: null,
        initAction: ''
      },
      {
        label: $t('$shop_search_21'),
        linkName: '',
        linkQuery: null,
        initAction: ''
      },
      {
        label: $t('$shop_search_22'),
        linkName: 'marketingList',
        linkQuery: null,
        initAction: ''
      },
      {
        label: '{shopTitle}',
        linkName: '',
        linkQuery: null,
        initAction: 'getShopTitle'
      }
    ],
    [
      {
        label: '{ market }',
        linkName: '',
        linkQuery: null,
        initAction: ''
      },
      {
        label: $t('$shop_search_21'),
        linkName: '',
        linkQuery: null,
        initAction: ''
      },
      {
        label: $t('$shop_search_22'),
        linkName: 'shopList',
        linkQuery: null,
        initAction: ''
      },
      {
        label: '{shopTitle}',
        linkName: '',
        linkQuery: null,
        initAction: 'getShopTitle'
      }
    ]
  ]

  const _BASEMARKETINGBC = [
    { label: '{ market }', linkName: '', linkQuery: null, initAction: '' },
    {
      label: $t('$shopAnalysis'),
      linkName: '',
      linkQuery: null,
      initAction: ''
    },
    {
      label: $t('$shop_all'),
      linkName: 'marketingList',
      linkQuery: null,
      initAction: ''
    },
    {
      label: '{shopTitle}',
      linkName: 'marketingList',
      linkQuery: { platform_shop_code: '{platformShopCode}' },
      initAction: ['getPlatformShopCode', 'getShopTitle']
    },
    {
      label: $t('$advertisementAnalysis'),
      linkName: 'analysis',
      linkQuery: { platform_shop_code: '{platformShopCode}', date: '{date}' },
      initAction: ['getPlatformShopCode', 'getDate']
    }
  ]

  const _BASESHOPCOMPAREBC = [
    { label: '{ market }', linkName: '', linkQuery: null, initAction: '' },
    {
      label: $t('$shopAnalysis'),
      linkName: '',
      linkQuery: null,
      initAction: ''
    },
    {
      label: $t('$shop_all'),
      linkName: 'shopList',
      linkQuery: null,
      initAction: ''
    }
  ]

  const _BASESHOPDETAILBC = [
    { label: '{ market }', linkName: '', linkQuery: null, initAction: '' },
    {
      label: $t('$shopAnalysis'),
      linkName: '',
      linkQuery: null,
      initAction: ''
    },
    {
      label: $t('$shop_all'),
      linkName: 'shopList',
      linkQuery: null,
      initAction: ''
    },
    {
      label: '{shopTitle}',
      linkName: 'shopList',
      linkQuery: { platform_shop_code: '{platformShopCode}' },
      initAction: ['getPlatformShopCode', 'getShopTitle']
    }
  ]

  const _BASESHOPITEMADBC1 = [
    { label: '{ market }', linkName: '', linkQuery: null, initAction: '' },
    {
      label: $t('$shopAnalysis'),
      linkName: '',
      linkQuery: null,
      initAction: ''
    },
    {
      label: $t('$shop_all'),
      linkName: 'marketingList',
      linkQuery: null,
      initAction: ''
    },
    {
      label: '{shopTitle}',
      linkName: 'marketingList',
      linkQuery: { platform_shop_code: '{platformShopCode}' },
      initAction: ['getPlatformShopCode', 'getShopTitle']
    },
    {
      label: $t('$advertisementAnalysis'),
      linkName: 'analysis',
      linkQuery: { platform_shop_code: '{platformShopCode}' },
      initAction: 'getPlatformShopCode'
    },
    {
      label: '{date}' + $t('$advertisementAnalysis'),
      linkName: 'analysisItemList',
      linkQuery: null,
      initAction: 'getDate'
    },
    {
      label: '{itemTitle}',
      linkName: 'analysisItemList',
      linkQuery: {
        platform_shop_code: '{platformShopCode}',
        date: '{date}',
        unique_item_code: '{uniqueItemCode}',
        from: '{from}'
      },
      initAction: [
        'getItemTitle',
        'getPlatformShopCode',
        'getDate',
        'getUniqueItemCode',
        'getFrom'
      ]
    }
  ]

  const _BASESHOPITEMADBC2 = [
    { label: '{ market }', linkName: '', linkQuery: null, initAction: '' },
    {
      label: $t('$shopAnalysis'),
      linkName: '',
      linkQuery: null,
      initAction: ''
    },
    {
      label: $t('$shop_all'),
      linkName: 'marketingList',
      linkQuery: null,
      initAction: ''
    },
    {
      label: '{shopTitle}',
      linkName: 'marketingList',
      linkQuery: { platform_shop_code: '{platformShopCode}' },
      initAction: ['getPlatformShopCode', 'getShopTitle']
    },
    {
      label: $t('$itemAdvertisement'),
      linkName: 'topItemList',
      linkQuery: null,
      initAction: ''
    },
    {
      label: '{itemTitle}',
      linkName: '',
      linkQuery: null,
      initAction: 'getItemTitle'
    }
  ]
  const linkName2Breadcrumb = {
    // -----
    shopList: _SHOPANDMARKETINGBC,
    marketingList: _SHOPANDMARKETINGBC,
    // -----
    shopSearch: [
      { label: '{ market }', linkName: '', linkQuery: null, initAction: '' },
      {
        label: $t('$shop_search_21'),
        linkName: '',
        linkQuery: null,
        initAction: ''
      },
      {
        label: $t('$shop_search_22'),
        linkName: 'shopList',
        linkQuery: null,
        initAction: ''
      },
      {
        label: $t('$shop_search_23'),
        linkName: '',
        linkQuery: null,
        initAction: ''
      }
    ],
    marketingSearch: [
      { label: '{ market }', linkName: '', linkQuery: null, initAction: '' },
      {
        label: $t('$shop_search_21'),
        linkName: '',
        linkQuery: null,
        initAction: ''
      },
      {
        label: $t('$shop_search_22'),
        linkName: 'marketingList',
        linkQuery: null,
        initAction: ''
      },
      {
        label: $t('$shop_search_55'),
        linkName: '',
        linkQuery: null,
        initAction: ''
      }
    ],
    // ----- BASEMARKETINGBC
    marketTrack: [
      [
        ..._BASEMARKETINGBC,
        {
          label: '{date}' + '{type}',
          linkName: '',
          linkQuery: null,
          initAction: ['getDate', 'getType']
        }
      ],
      [
        ..._BASEMARKETINGBC,
        {
          label: '{itemTitle}',
          linkName: '',
          linkQuery: null,
          initAction: 'getItemTitle'
        },
        {
          label: '{date}' + '{type}',
          linkName: '',
          linkQuery: null,
          initAction: ['getDate', 'getType']
        }
      ]
    ],
    analysisItemAd: [
      ..._BASEMARKETINGBC,
      {
        label: '{date}' + $t('$shop_item_ads'),
        linkName: '',
        linkQuery: null,
        initAction: 'getDate'
      }
    ],
    analysisShopAd: [
      ..._BASEMARKETINGBC,
      {
        label: '{date}' + $t('$shop_tableName9'),
        linkName: '',
        linkQuery: null,
        initAction: 'getDate'
      }
    ],

    analysisItemList: [
      ..._BASEMARKETINGBC,
      {
        label: '{date}' + $t('$itemAdvertisement'),
        linkName: '',
        linkQuery: null,
        initAction: 'getDate'
      }
    ],
    // -----BASESHOPCOMPAREBC
    shopTrend: [
      ..._BASESHOPCOMPAREBC,
      {
        label: $t('$shop_shop_compare'),
        linkName: '',
        linkQuery: null,
        initAction: ''
      }
    ],
    categoryCompare: [
      ..._BASESHOPCOMPAREBC,
      {
        label: $t('$shop_category_compare'),
        linkName: '',
        linkQuery: null,
        initAction: ''
      }
    ],
    strategyCompare: [
      ..._BASESHOPCOMPAREBC,
      {
        label: $t('$shop_strategy_compare'),
        linkName: '',
        linkQuery: null,
        initAction: ''
      }
    ],
    shopItems: [
      ..._BASESHOPCOMPAREBC,
      { label: $t('$itemAll'), linkName: '', linkQuery: null, initAction: '' }
    ],
    // -----
    itemListTrack: [
      { label: '{ market }', linkName: '', linkQuery: null, initAction: '' },
      {
        label: $t('$stat_shopAnalysis'),
        linkName: '',
        linkQuery: null,
        initAction: ''
      },
      {
        label: $t('$shop_all'),
        linkName: 'shopList',
        linkQuery: null,
        initAction: ''
      },
      {
        label: '{trackType}',
        linkName: '',
        linkQuery: null,
        initAction: 'getTrackType'
      }
    ],
    // -----BASESHOPDETAILBC
    itemList: [
      ..._BASESHOPDETAILBC,
      { label: $t('$itemAll'), linkName: '', linkQuery: null, initAction: '' }
    ],
    trend: [
      ..._BASESHOPDETAILBC,
      {
        label: $t('$ShopSituation'),
        linkName: '',
        linkQuery: null,
        initAction: ''
      }
    ],
    shopTrack: [
      [
        ..._BASESHOPDETAILBC,
        {
          label: $t('$shopAdd'),
          linkName: '',
          linkQuery: null,
          initAction: ''
        },
        {
          label: '{type2}',
          linkName: '',
          linkQuery: null,
          initAction: 'getType2'
        }
      ],
      [
        ..._BASESHOPDETAILBC,
        {
          label: $t('$shopAdd'),
          linkName: 'shopTrack',
          linkQuery: null,
          initAction: ''
        },
        {
          label: '{itemTitle}',
          linkName: '',
          linkQuery: null,
          initAction: 'getItemTitle'
        },
        {
          label: '{type2}',
          linkName: '',
          linkQuery: null,
          initAction: 'getType2'
        }
      ]
    ],
    shopDetail: [
      ..._BASESHOPDETAILBC,
      {
        label: $t('$shopDetail'),
        linkName: '',
        linkQuery: null,
        initAction: ''
      }
    ],
    salesTotal: [
      ..._BASESHOPDETAILBC,
      {
        label: $t('$structuralAnalysis'),
        linkName: '',
        linkQuery: null,
        initAction: ''
      }
    ],
    category: [
      ..._BASESHOPDETAILBC,
      {
        label: $t('$categoryAnalysis'),
        linkName: '',
        linkQuery: null,
        initAction: ''
      }
    ],
    topItemList: [
      ..._BASESHOPDETAILBC,
      {
        label: $t('$itemAdvertisement'),
        linkName: '',
        linkQuery: null,
        initAction: ''
      }
    ],
    analysis: [
      ..._BASESHOPDETAILBC,
      {
        label: $t('$advertisementAnalysis'),
        linkName: '',
        linkQuery: null,
        initAction: ''
      }
    ],
    trendDetail: [
      ..._BASESHOPDETAILBC,
      {
        label: $t('$ShopSituation'),
        linkName: '',
        linkQuery: null,
        initAction: ''
      }
    ],
    // -----
    itemAds: [
      [
        ..._BASESHOPITEMADBC1,
        {
          label: $t('$shop_item_ads'),
          linkName: '',
          linkQuery: null,
          initAction: ''
        }
      ],
      [
        _BASESHOPITEMADBC2,
        {
          label: $t('$shop_item_ads'),
          linkName: '',
          linkQuery: null,
          initAction: ''
        }
      ]
    ],
    adsAnalysis: [
      [
        ..._BASESHOPITEMADBC1,
        {
          label: $t('$advertisementAnalysis'),
          linkName: '',
          linkQuery: null,
          initAction: ''
        }
      ],
      [
        ..._BASESHOPITEMADBC2,
        {
          label: $t('$advertisementAnalysis'),
          linkName: '',
          linkQuery: null,
          initAction: ''
        }
      ]
    ],
    itemAdd: [
      [
        ..._BASESHOPITEMADBC1,
        {
          label: $t('$advertisementAnalysis'),
          linkName: '',
          linkQuery: null,
          initAction: ''
        }
      ],
      [
        ..._BASESHOPITEMADBC2,
        {
          label: $t('$trackItem'),
          linkName: '',
          linkQuery: null,
          initAction: ''
        }
      ]
    ]
  }

  const breadcrumbParams = {}

  return {
    path2linkName,
    linkName2Breadcrumb,
    breadcrumbParams,
    breadcrumb: [],
    refresh: 0
  }
}
