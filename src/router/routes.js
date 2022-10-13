import { $t } from 'boot/i18n'
const routes = [
  {
    path: '',
    component: () => import('layouts/MainLayout.vue'),
    meta: {
      title: $t('$growthAnalysis')
    },
    children: [
      {
        path: '/',
        component: () => import('pages/IndexPage.vue'),
        name: 'growth'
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
