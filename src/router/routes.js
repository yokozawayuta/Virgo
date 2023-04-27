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
            component: () => import('pages/item/catalogList/index.vue')
          },
          {
            path: 'search',
            name: 'searchItem',
            component: () => import('pages/item/searchItem/index.vue')
          },
          {
            path: 'itemList',
            name: 'itemListItem',
            component: () => import('pages/item/itemList/index.vue')
          },
          {
            path: 'itemListTrack',
            name: 'itemListTrack',
            component: () => import('pages/item/ItemListTrack.vue')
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
        redirect: { name: '' },
        children: [
          {
            path: '',
            name: '',
            component: () => import('pages/shop/list/Index.vue')
          },
          {
            path: 'itemChangeNameOrPrice',
            name: 'itemChangeNameOrPrice',
            component: () => import('pages/shop/shopItem/ItemChangeNameOrPrice.vue')
          },
          {
            path: 'itemList/:id',
            name: 'itemList',
            component: () => import('src/pages/shop/shopItem/ItemList.vue')
          }
        ]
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
        path: 'test',
        // component: () => import('pages/stat/component/index.vue')
        component: () => import('pages/stat/stat/trend/TrendIndex.vue')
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
    path: '/:catchAll(.*)*',
    component: () => import('pages/ErrorNotFound.vue')
  }
]

export default routes
