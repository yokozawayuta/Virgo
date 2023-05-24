import { $t } from 'boot/i18n'
import store from 'src/store/index.js'
const routes = [
  {
    path: '/',
    component: () => import('layouts/MainLayout.vue'),
    name: 'mainlayout',
    redirect: { name: 'makerGrowth' },
    children: [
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
            path: 'trend',
            name: 'itemTrend',
            component: () => import('pages/item/trend/index.vue')
          },
          {
            path: 'track',
            name: 'itemTrack',
            component: () => import('pages/item/track/index.vue')
          },
          {
            path: 'itemList',
            name: 'itemListItem',
            component: () => import('pages/item/itemList/index.vue')
          },
          {
            path: 'itemListTracks',
            name: 'itemListTracks',
            component: () => import('pages/item/ItemListTrack.vue')
          },
          {
            path: 'itemRankTrend/:id',
            redirect: { name: 'itemRankTrendNoShopId' }
          },
          {
            path: 'itemRankTrend',
            name: 'itemRankTrendNoShopId',
            component: () => import('pages/item/itemRankTrend/index.vue')
          },
          {
            path: 'compareItem',
            name: 'itemCompareItem',
            component: () => import('pages/item/compare/Index.vue')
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
            name: 'item',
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
            path: 'detail',
            name: 'detail',
            redirect: { name: 'error' },
            children: [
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
                path: 'shopDetail',
                name: 'shopDetail',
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
                path: 'topItemList',
                name: 'topItemList',
                component: () => import('pages/shop/detail/index.vue')
              },
              {
                path: 'analysis',
                name: 'analysis',
                component: () => import('pages/shop/detail/index.vue'),
                beforeRouteEnter(to, from, next) {
                  if (to.query?.Cpage === 'amazon') {
                    next({ name: 'error' })
                  }
                }
              },
              {
                path: 'trendDetail',
                name: 'trendDetail',
                component: () => import('pages/shop/detail/TrendDetail.vue')
              }
            ]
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
              }, {
                path: 'shopTrend',
                name: 'shopTrend',
                component: () => import('pages/shop/shopCompare/index.vue')
              }, {
                path: 'strategyCompare',
                name: 'strategyCompare',
                component: () => import('pages/shop/shopCompare/index.vue')
              }, {
                path: 'categoryCompare',
                name: 'categoryCompare',
                component: () => import('pages/shop/shopCompare/index.vue')
              }
            ]
          },
          {
            path: 'marketing',
            name: 'marketing',
            redirect: { name: 'AnalysisItemList' },
            children: [
              {
                path: 'AnalysisItemList',
                name: 'AnalysisItemList',
                component: () => import('pages/shop/marketing/index.vue')
              },
              {
                path: 'AnalysisShopAd',
                name: 'AnalysisShopAd',
                component: () => import('pages/shop/marketing/index.vue')
              },
              {
                path: 'AnalysisItemAd',
                name: 'AnalysisItemAd',
                component: () => import('pages/shop/marketing/index.vue')
              },
              {
                path: 'track',
                name: 'track',
                component: () => import('pages/shop/marketing/index.vue')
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
          }, {
            path: 'search',
            name: 'marketingSearch',
            component: () => import('pages/shop/search/MarketingSearch.vue')
          },
          {
            path: 'ads',
            name: 'ads',
            redirect: { name: 'shopItems' },
            children: [
              {
                path: 'itemAds',
                name: 'itemAds',
                component: () => import('pages/shop/ads/index.vue')
              },
              {
                path: 'adsAnalysis',
                name: 'adsAnalysis',
                component: () => import('pages/shop/ads/index.vue')
              },
              {
                path: 'itemAdd',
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
        path: '/stat',
        name: 'stat',
        meta: {
          title: $t('$stat_stat')
        },
        component: () => import('pages/stat/stat/Index.vue')
      },
      {
        path: '/stat/ent',
        name: 'ent',
        meta: {
          title: $t('$stat_stat')
        },
        component: () => import('pages/stat/ent/Index.vue')
      },
      {
        path: 'test'
        // component: () => import('pages/stat/component/index.vue')
        // component: () => import('pages/shop/shopCompare/categoryCompare/Index.vue')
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
  // Always leave this as last one,
  // but you can also remove it
  {
    path: '/error/404',
    name: '404',
    component: () => import('pages/ErrorNotFoundWithoutBack.vue')
  },
  {
    path: '/error/noAuth',
    name: 'noAuth',
    component: () => import('pages/ErrorNoAuth.vue')
  },
  {
    path: '/:catchAll(.*)*',
    name: 'error',
    component: () => import('pages/ErrorNotFound.vue')
  }
]

export default routes
