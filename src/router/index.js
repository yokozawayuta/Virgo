import {
  createRouter,
  createMemoryHistory,
  createWebHistory,
  createWebHashHistory
} from 'vue-router'

import routes from './routes'

import store from '@/store/index.js'

// import { open, close } from '@/util/loading.js'
/*
 * If not building with SSR mode, you can
 * directly export the Router instantiation;
 *
 * The function below can be async too; either use
 * async/await or return a Promise which resolves
 * with the Router instance.
 */

const createHistory = process.env.SERVER
  ? createMemoryHistory
  : process.env.VUE_ROUTER_MODE === 'history'
  ? createWebHistory
  : createWebHashHistory

const Router = createRouter({
  scrollBehavior: () => ({ left: 0, top: 0 }),
  routes,

  // Leave this as is and make changes in quasar.conf.js instead!
  // quasar.conf.js -> build -> vueRouterMode
  // quasar.conf.js -> build -> publicPath
  history: createHistory(
    process.env.MODE === 'ssr' ? void 0 : process.env.VUE_ROUTER_BASE
  )
})
// 路由守卫
Router.beforeEach((to, from, next) => {
  // open()
  if (to.meta.title) {
    document.title = to.meta.title + '- Nint'
  }
  store.commit('example/resetError')
  const market = ['rakuten', 'yahoo', 'amazon']
  if (to.query.Cpage && !market.includes(to.query.Cpage)) {
    // close()
    next({ name: '404' })
  }
  next()
})

Router.onError((error) => {
  const pattern = /Loading chunk (\d)+ failed/g
  const isChunkLoadFailed = error.message.match(pattern)
  // const targetPath = Router.history.pending.fullPath //古い書き方
  if (isChunkLoadFailed) {
    const targetPath = Router.currentRoute.value.fullPath; // 修正
    Router.replace(targetPath)
  }
})
export default Router
