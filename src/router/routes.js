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
            component: () => import('pages/growth/IndexPage.vue'),
            beforeEnter: (to, from, next) => {
              const market = ['rakuten', 'yahoo', 'amazon']
              if (to.query.Cpage && !market.includes(to.query.Cpage)) {
                next({ name: '404' })
              }
              next()
            }
          },
          {
            path: 'shop',
            name: 'shopGrowth',
            component: () => import('pages/growth/IndexPage.vue'),
            beforeEnter: (to, from, next) => {
              const market = ['rakuten', 'yahoo', 'amazon']
              if (to.query.Cpage && !market.includes(to.query.Cpage)) {
                next({ name: '404' })
              }
              next()
            }
          }
        ]
      },
      {
        path: '/notification',
        meta: {
          title: '通知設定'
        },
        redirect: { name: 'setting' },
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
        children: [
          {
            path: '',
            name: 'index',
            component: () => import('pages/shop/Index.vue')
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
    component: () => import('pages/ErrorNotFound.vue')
  },
  {
    path: '/:catchAll(.*)*',
    component: () => import('pages/ErrorNotFound.vue')
  }
]

export default routes
