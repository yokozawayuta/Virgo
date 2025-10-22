import { $t } from '@/boot/i18n'
import store from '@/store/index.js'

const routes = [
  {
    path: '/',
    component: () => import('layouts/MainLayout.vue'),
    name: 'mainlayout',
    redirect: { name: 'makerGrowth' },
    children: [
      {
        path: '/purchase',
        name: 'purchase',
        component: () => import('pages/purchase/index.vue')
      },
      {
        path: '/growth',
        meta: {
          title: $t('$growthAnalysis')
        },
        redirect: { name: 'makerGrowth' },
        children: [
          {
            path: 'maker',
            name: 'makerGrowth',
            component: () => import('pages/growth/IndexPage.vue')
          },
          {
            path: 'shop',
            name: 'shopGrowth',
            component: () => import('pages/growth/IndexPage.vue')
          }
        ]
      },
      {
        path: '/news/notice',
        name: 'news',
        component: () => import('pages/news/Index.vue')
      },
      {
        path: '/personal',
        meta: {
          title: $t('$personal')
        },
        redirect: { name: 'personalInformation' },
        children: [
          {
            path: 'information',
            name: 'personalInformation',
            component: () => import('pages/personal/index.vue')
          },
          {
            path: 'password',
            name: 'personalPassword',
            component: () => import('pages/personal/index.vue')
          },
          {
            path: 'orderList',
            name: 'personalOrderlist',
            component: () => import('pages/personal/index.vue')
          },
          {
            path: 'requestList',
            name: 'personalRequestlist',
            component: () => import('pages/personal/index.vue')
          },
          {
            path: 'letter',
            name: 'personalLetter',
            component: () => import('pages/personal/index.vue')
          },
          {
            path: 'priceSimulation',
            name: 'priceSimulation',
            component: () => import('pages/priceSimulation/Index.vue')
          }
        ]
      },
      {
        path: '/item',
        meta: {
          title: $t('$itemAnalysis')
        },
        redirect: { name: 'catalogList' },
        children: [
          {
            path: 'catalogList',
            name: 'catalogList',
            component: () => import('pages/item/cataloglist/index.vue')
          },
          {
            path: 'search',
            name: 'searchItem',
            component: () => import('pages/item/searchItem/index.vue')
          },
          {
            path: 'searchKeyword',
            name: 'searchKeyword',
            component: () => import('pages/item/searchKeyword/index.vue')
          },
          {
            path: 'trend',
            name: 'itemTrend',
            component: () => import('pages/item/trend/index.vue')
          },
          {
            path: 'track',
            name: 'itemTrack',
            component: () => import('pages/item/track.vue')
          },
          {
            path: 'itemList',
            name: 'itemListItem',
            component: () => import('pages/item/itemList/index.vue')
          },
          {
            path: 'itemListTrack',
            name: 'itemListTracks',
            component: () => import('pages/item/ItemListTrack.vue')
          },
          {
            path: 'itemRankTrend/:id',
            redirect: { name: 'itemRankTrend' }
          },
          {
            path: 'detail',
            name: 'itemRankTrend',
            component: () => import('pages/item/itemRankTrend/index.vue')
          },
          {
            path: 'keywordAnalysis',
            name: 'itemKeywordAnalysis',
            component: () => import('pages/item/keywordAnalysis/index.vue')
          },
          {
            path: 'keywordRecommend',
            redirect: (to) => ({
              name: 'itemKeywordAnalysis',
              query: { ...to.query, tab: 'recommend' }
            })
          },
          {
            path: 'keywordApearTrack',
            redirect: (to) => ({
              name: 'itemKeywordAnalysis',
              query: { ...to.query, tab: 'track' }
            })
          },
          {
            path: 'keywordApearDetail',
            name: 'itemKeywordApearDetail',
            component: () => import('pages/item/keywordApearDetail/index.vue')
          },
          {
            path: 'compareItem',
            name: 'itemCompareItem',
            component: () => import('pages/item/compare/index.vue')
          },
          {
            path: 'asinTrend',
            name: 'itemPriceTrend',
            meta: {
              title: $t('$asinAnalysis')
            },
            component: () => import('pages/item/itemAsin.vue')
          },
          {
            path: 'asinDetail',
            name: 'itemPriceTrendSingle',
            meta: {
              title: $t('$asinAnalysis')
            },
            component: () => import('pages/item/itemAsin.vue')
          },
          {
            path: 'trackFromDetail/:id',
            redirect: { name: 'itemTrackFromDetail' }
          },
          {
            path: 'trackFromDetail',
            name: 'itemTrackFromItemList',
            component: () => import('pages/item/trackFromItemList.vue')
          }
        ]
      },
      // Mall Redirects
      {
        path: '/yahoo',
        meta: {
          title: 'unknown'
        },
        redirect: { name: '404' },
        children: [
          {
            path: 'item',
            redirect: { name: 'catalogList', query: { Cpage: 'yahoo' } },
            children: [
              {
                path: 'catalogList',
                redirect: { name: 'catalogList', query: { Cpage: 'yahoo' } }
              },
              {
                path: 'search',
                redirect: { name: 'searchItem', query: { Cpage: 'yahoo' } }
              },
              {
                path: 'searchKeyword',
                redirect: { name: 'searchKeyword', query: { Cpage: 'yahoo' } }
              },
              {
                path: 'trend',
                redirect: { name: 'itemTrend', query: { Cpage: 'yahoo' } }
              },
              {
                path: 'track',
                redirect: { name: 'itemTrack', query: { Cpage: 'yahoo' } }
              },
              {
                path: 'itemList',
                redirect: { name: 'itemListItem', query: { Cpage: 'yahoo' } }
              },
              {
                path: 'itemListTrack',
                redirect: { name: 'itemListTracks', query: { Cpage: 'yahoo' } }
              },
              {
                path: 'itemRankTrend/:id',
                redirect: { name: 'itemRankTrend', query: { Cpage: 'yahoo' } }
              },
              {
                path: 'itemRankTrend',
                redirect: { name: 'itemRankTrend', query: { Cpage: 'yahoo' } }
              },
              {
                path: 'keywordAnalysis',
                redirect: {
                  name: 'itemKeywordAnalysis',
                  query: { Cpage: 'yahoo' }
                }
              },
              {
                path: 'keywordRecommend',
                redirect: (to) => ({
                  name: 'itemKeywordAnalysis',
                  query: { ...to.query, Cpage: 'yahoo', tab: 'recommend' }
                })
              },
              {
                path: 'keywordApearTrack',
                redirect: (to) => ({
                  name: 'itemKeywordAnalysis',
                  query: { ...to.query, Cpage: 'yahoo', tab: 'track' }
                })
              },
              {
                path: 'keywordApearDetail',
                redirect: {
                  name: 'itemKeywordApearDetail',
                  query: { Cpage: 'yahoo' }
                }
              },
              {
                path: 'compareItem',
                redirect: { name: 'itemCompareItem', query: { Cpage: 'yahoo' } }
              },
              {
                path: 'itemPriceTrend',
                redirect: { name: 'itemPriceTrend', query: { Cpage: 'yahoo' } }
              },
              {
                path: 'itemPriceTrendSingle',
                redirect: {
                  name: 'itemPriceTrendSingle',
                  query: { Cpage: 'yahoo' }
                }
              },
              {
                path: 'trackFromItemList/:id',
                redirect: {
                  name: 'itemTrackFromItemList',
                  query: { Cpage: 'yahoo' }
                }
              },
              {
                path: 'trackFromItemList',
                redirect: {
                  name: 'itemTrackFromItemList',
                  query: { Cpage: 'yahoo' }
                }
              }
            ]
          }
        ]
      },
      {
        path: '/amazon',
        meta: {
          title: 'unknown'
        },
        redirect: { name: '404' },
        children: [
          {
            path: 'item',
            redirect: { name: 'catalogList', query: { Cpage: 'amazon' } },
            children: [
              {
                path: 'catalogList',
                redirect: { name: 'catalogList', query: { Cpage: 'amazon' } }
              },
              {
                path: 'search',
                redirect: { name: 'searchItem', query: { Cpage: 'amazon' } }
              },
              {
                path: 'searchKeyword',
                redirect: { name: 'searchKeyword', query: { Cpage: 'amazon' } }
              },
              {
                path: 'trend',
                redirect: { name: 'itemTrend', query: { Cpage: 'amazon' } }
              },
              {
                path: 'track',
                redirect: { name: 'itemTrack', query: { Cpage: 'amazon' } }
              },
              {
                path: 'itemList',
                redirect: { name: 'itemListItem', query: { Cpage: 'amazon' } }
              },
              {
                path: 'itemListTrack',
                redirect: { name: 'itemListTracks', query: { Cpage: 'amazon' } }
              },
              {
                path: 'itemRankTrend/:id',
                redirect: { name: 'itemRankTrend', query: { Cpage: 'amazon' } }
              },
              {
                path: 'itemRankTrend',
                redirect: { name: 'itemRankTrend', query: { Cpage: 'amazon' } }
              },
              {
                path: 'keywordAnalysis',
                redirect: {
                  name: 'itemKeywordAnalysis',
                  query: { Cpage: 'amazon' }
                }
              },
              {
                path: 'keywordRecommend',
                redirect: (to) => ({
                  name: 'itemKeywordAnalysis',
                  query: { ...to.query, Cpage: 'amazon', tab: 'recommend' }
                })
              },
              {
                path: 'keywordApearTrack',
                redirect: (to) => ({
                  name: 'itemKeywordAnalysis',
                  query: { ...to.query, Cpage: 'amazon', tab: 'track' }
                })
              },
              {
                path: 'keywordApearDetail',
                redirect: {
                  name: 'itemKeywordApearDetail',
                  query: { Cpage: 'amazon' }
                }
              },
              {
                path: 'compareItem',
                redirect: {
                  name: 'itemCompareItem',
                  query: { Cpage: 'amazon' }
                }
              },
              {
                path: 'itemPriceTrend',
                redirect: { name: 'itemPriceTrend', query: { Cpage: 'amazon' } }
              },
              {
                path: 'itemPriceTrendSingle',
                redirect: {
                  name: 'itemPriceTrendSingle',
                  query: { Cpage: 'amazon' }
                }
              },
              {
                path: 'trackFromItemList/:id',
                redirect: {
                  name: 'itemTrackFromItemList',
                  query: { Cpage: 'amazon' }
                }
              },
              {
                path: 'trackFromItemList',
                redirect: {
                  name: 'itemTrackFromItemList',
                  query: { Cpage: 'amazon' }
                }
              }
            ]
          }
        ]
      },
      {
        path: '/notification',
        meta: {
          title: '通知設定'
        },
        redirect: { name: 'log' },
        children: [
          {
            path: 'setting',
            name: 'setting',
            component: () => import('pages/noticeSetting/index.vue')
          },
          {
            path: 'item',
            name: 'notificationItem',
            component: () => import('pages/noticeSetting/index.vue')
          },
          {
            path: 'log',
            name: 'log',
            component: () => import('pages/noticeSetting/index.vue')
          }
        ]
      },
      {
        path: '/shop',
        name: 'index',
        meta: {
          title: $t('$shopAnalysis')
        },
        redirect: { name: 'shopList' },
        children: [
          {
            path: 'list',
            name: 'shopList',
            component: () => import('pages/shop/list/Index.vue')
          },
          {
            path: 'shopItemCompare',
            name: 'shopItemCompare',
            component: () => import('pages/shop/shopItemCompare.vue')
          },
          {
            path: 'search',
            name: 'shopSearch',
            component: () => import('pages/shop/search/ShopSearch.vue')
          },
          {
            path: 'itemListTrack',
            name: 'itemListTrack',
            component: () => import('src/pages/shop/ItemChangeNameOrPrice.vue')
          },
          {
            path: 'shopItemDetail',
            name: 'shopItemDetail',
            component: () => import('src/pages/shop/shopItemDetail.vue')
          },
          {
            path: 'shopItemDetailTrack',
            name: 'shopItemDetailTrack',
            component: () => import('src/pages/shop/shopItemDetailTrack.vue')
          },
          {
            path: 'detail',
            name: 'shopDetail',
            component: () => import('src/pages/shop/detail/index.vue')
          },
          {
            path: 'itemList',
            name: 'itemList',
            component: () => import('pages/shop/detail/index.vue')
          },
          {
            path: 'trend',
            name: 'trend',
            component: () => import('pages/shop/detail/index.vue')
          },
          {
            path: 'shopTrack',
            name: 'shopTrack',
            component: () => import('pages/shop/detail/index.vue')
          },
          {
            path: 'salesTotal',
            name: 'salesTotal',
            component: () => import('pages/shop/detail/index.vue')
          },
          {
            path: 'category',
            name: 'category',
            component: () => import('pages/shop/detail/index.vue')
          },
          {
            path: 'trendDetail',
            name: 'trendDetail',
            component: () => import('pages/shop/detail/TrendDetail.vue')
          },
          {
            path: 'amazonDetail',
            name: 'amazonDetail',
            component: () => import('pages/shop/detail/amazonDetail.vue')
          },
          {
            path: 'compare',
            name: 'compare',
            redirect: { name: 'shopTrend' },
            children: [
              {
                path: 'shopItems',
                name: 'shopItems',
                component: () => import('pages/shop/shopCompare/index.vue')
              },
              {
                path: 'shopTrend',
                name: 'shopTrend',
                component: () => import('pages/shop/shopCompare/index.vue')
              },
              {
                path: 'strategyCompare',
                name: 'strategyCompare',
                component: () => import('pages/shop/shopCompare/index.vue')
              },
              {
                path: 'categoryCompare',
                name: 'categoryCompare',
                component: () => import('pages/shop/shopCompare/index.vue')
              }
            ]
          }
        ]
      },
      {
        path: '/marketing',
        name: 'marketingIndex',
        meta: {
          title: $t('$shopAnalysis')
        },
        redirect: { name: 'marketingList' },
        children: [
          {
            path: 'list',
            name: 'marketingList',
            component: () => import('pages/shop/list/Index.vue')
          },
          {
            path: 'itemList',
            name: 'topItemList',
            component: () => import('pages/shop/detail/index.vue'),
            beforeRouteEnter(to, from, next) {
              if (to.query?.Cpage === 'amazon') {
                next({ name: 'error' })
              }
            }
          },
          {
            path: 'search',
            name: 'marketingSearch',
            component: () => import('pages/shop/search/MarketingSearch.vue')
          },
          {
            path: 'adAnalysis',
            name: 'analysis',
            component: () => import('pages/shop/detail/index.vue'),
            beforeRouteEnter(to, from, next) {
              if (to.query?.Cpage === 'amazon') {
                next({ name: 'error' })
              }
            }
          },
          {
            path: 'ad',
            name: 'ad',
            redirect: { name: 'itemList' },
            children: [
              {
                path: 'itemList',
                name: 'analysisItemList',
                component: () => import('pages/shop/marketing/index.vue')
              },
              {
                path: 'shopAdList',
                name: 'analysisShopAd',
                component: () => import('pages/shop/marketing/index.vue')
              },
              {
                path: 'itemAdList',
                name: 'analysisItemAd',
                component: () => import('pages/shop/marketing/index.vue')
              },
              {
                path: 'itemTrack',
                name: 'marketTrack',
                component: () => import('pages/shop/marketing/index.vue')
              }
            ]
          },
          {
            path: 'item',
            name: 'item',
            redirect: { name: 'shopItems' },
            children: [
              {
                path: 'adList',
                name: 'itemAds',
                component: () => import('pages/shop/ads/index.vue')
              },
              {
                path: 'adAnalysis',
                name: 'adsAnalysis',
                component: () => import('pages/shop/ads/index.vue')
              },
              {
                path: 'track',
                name: 'itemAdd',
                component: () => import('pages/shop/ads/index.vue')
              }
            ]
          }
        ],
        beforeRouteEnter(to, from, next) {
          if (to.query?.Cpage === 'amazon') {
            next({ name: 'error' })
          }
        }
      },
      {
        path: '/statPro',
        name: 'stat',
        meta: {
          title: $t('$stat_stat')
        },
        component: () => import('pages/stat/statPro/statIndex.vue')
      },
      {
        path: '/statEnt',
        name: 'ent',
        meta: {
          title: $t('$stat_stat')
        },
        component: () => import('pages/stat/ent/Index.vue')
      },
      {
        path: '/dashboard',
        name: 'dashboard',
        meta: {
          title: $t('$dashboard')
        },
        component: () => import('pages/dashboard/Index.vue')
      },
      {
        path: '/dashboard/addchart',
        name: 'addchart',
        meta: {
          title: $t('$dashboard')
        },
        component: () => import('pages/dashboard/addReport.vue')
      },
      {
        path: '/dashboard/shopCategoryCompare',
        name: 'shopCategoryCompare',
        meta: {
          title: $t('$dashboard')
        },
        component: () =>
          import('pages/dashboard/shopCompetition/shopCategoryCompare.vue')
      },
      {
        path: '/dashboard/shopCompetitionItem',
        name: 'shopCompetitionItem',
        meta: {
          title: $t('$dashboard')
        },
        component: () => import('pages/shop/shopCompare/shopItems.vue')
      },
      {
        path: '/dashboard/trackTitlePrice',
        name: 'trackTitlePrice',
        meta: {
          title: $t('$dashboard')
        },
        component: () => import('components/pages/item/track/Search.vue')
      },
      {
        path: '/dashboard/shopStrategy',
        name: 'shopStrategy',
        meta: {
          title: $t('$dashboard')
        },
        component: () =>
          import('pages/dashboard/shopCompetition/shopStrategy.vue')
      },
      {
        path: '/dashboard/my-shop',
        name: 'myShop',
        component: () => import('pages/dashboard/myShop.vue')
      },
      {
        path: '/plan',
        name: 'plan',
        meta: {
          title: $t('$plan')
        },
        component: () => import('pages/plan/index.vue')
      },
      {
        // component: () => import('pages/shop/shopCompare/categoryCompare/Index.vue')
        path: '/rank',
        meta: {
          title: 'ランキング分析'
        },
        component: () => import('pages/rank/Index.vue'),
        redirect: { name: 'rankIndex' },
        children: [
          {
            path: 'index',
            name: 'rankIndex',
            component: () => import('pages/rank/index/Index.vue')
          },
          {
            path: 'search',
            name: 'rankSearch',
            component: () => import('pages/rank/search/Index.vue')
          }
        ]
      },
      {
        path: '/rank/detail',
        meta: {
          title: 'ランキング分析'
        },
        name: 'rankDetail',
        component: () => import('pages/rank/detail/Index.vue')
      },
      {
        path: '/agreement-success',
        meta: {
          title: $t('$agreementSuccess')
        },
        name: 'agreementSuccess',
        component: () => import('pages/agreementSuccess/index.vue')
      },
      {
        path: 'error',
        beforeEnter: (to, from, next) => {
          store.commit('example/setErrorNoAuth')
          next()
          // ...
        },
        component: () => import('pages/BlankPage.vue')
      }
    ]
  },
  {
    path: '/report',
    name: 'report',
    component: () => import('layouts/ReportLayout.vue'),
    redirect: { name: 'shopItems' },
    children: [
      {
        path: 'index',
        name: 'reportIndex',
        component: () => import('pages/report/Index.vue')
      },
      {
        path: 'info',
        name: 'reportInfo',
        component: () => import('pages/report/Info.vue')
      }
    ]
  },
  {
    path: '/attributeAll',
    component: () => import('layouts/AllPlatformLayout.vue'),
    name: '',
    redirect: { name: 'attributeAll' },
    children: [
      {
        path: 'top',
        name: 'attributeAllDahsboard',
        meta: {
          title: 'ダッシュボード'
        },
        component: () => import('pages/allPlatform/dashboard/Index.vue')
      },

      {
        path: 'index',
        name: 'attributeAll',
        meta: {
          title: $t('$stat_stat')
        },
        component: () => import('pages/allPlatform/Index.vue')
      }
    ]
  },
  {
    path: '/agreement',
    meta: {
      title: $t('$agreement')
    },
    name: 'agreement',
    component: () => import('pages/agreement/index.vue')
  },

  // Always leave this as last one,
  // but you can also remove it
  {
    path: '/error/404',
    name: '404',
    component: () => import('pages/ErrorNotFound.vue')
  },

  {
    path: '/:catchAll(.*)*',
    name: 'error',
    component: () => import('pages/ErrorNotFound.vue')
  }
]

export default routes
