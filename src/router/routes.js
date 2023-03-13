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
          title: $t('$growthAnalysis')
        },
        redirect: { name: '' },
        children: [
          {
            path: '',
            name: '',
            component: () => import('pages/shop/list/Index.vue')
          },
          {
            path: '/',
            component: () => import('pages/shop/shopItem/Info.vue'),
            name: 'info',
            redirect: { name: 'itemList' },
            children: [
              {
                path: 'itemList',
                name: 'itemList',
                component: () => import('pages/shop/shopItem/itemList.vue')
              }
            ]
          }
        ]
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
