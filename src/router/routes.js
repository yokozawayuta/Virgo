import { $t } from 'boot/i18n'
import store from 'src/store/index.js'
const routes = [
  {
    path: '/',
    component: () => import('layouts/MainLayout.vue'),
    meta: {
      title: $t('$growthAnalysis')
    },
    children: [
      {
        path: '',
        name: 'growth',
        component: () => import('pages/IndexPage.vue')
      },
      {
        path: 'error',
        beforeEnter: (to, from, next) => {
          store.commit('example/setError')
          // ...
        }
      }
    ]
  },

  // Always leave this as last one,
  // but you can also remove it
  {
    path: '/:catchAll(.*)*',
    component: () => import('pages/ErrorNotFound.vue')
  }
]

export default routes
