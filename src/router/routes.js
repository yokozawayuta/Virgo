import { $t } from 'boot/i18n'
import store from 'src/store/index.js'
const routes = [
  {
    path: '/',
    component: () => import('layouts/MainLayout.vue'),
    name: 'mainlayout',
    meta: {
      title: $t('$growthAnalysis')
    },
    redirect: { name: 'makerGrowth' },
    children: [
      {
        path: '/maker',
        name: 'makerGrowth',
        component: () => import('pages/IndexPage.vue'),
        beforeEnter: (to, from, next) => {
          const market = ['rakuten', 'yahoo', 'amazon']
          if (to.query.Cpage && !market.includes(to.query.Cpage)) {
            next({ name: '404' })
          }
          next()
        }
      },
      {
        path: '/shop',
        name: 'shopGrowth',
        component: () => import('pages/IndexPage.vue'),
        beforeEnter: (to, from, next) => {
          const market = ['rakuten', 'yahoo', 'amazon']
          if (to.query.Cpage && !market.includes(to.query.Cpage)) {
            next({ name: '404' })
          }
          next()
        }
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
