import {
  createRouter,
  createMemoryHistory,
  createWebHistory,
  createWebHashHistory
} from 'vue-router'

import { getAllAuth } from 'src/api/base.js'
import store from 'src/store/index.js'

import routes from './routes'
// import { open, close } from 'src/util/loading.js'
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
  getAllAuth({ market: to.query.Cpage || 'rakuten' }).then((res) => {
    if (res.data.code === 20000) {
      store.commit('example/setAllAuth', res.data.data)
      const marketingInvisibleAuth = {
        rakuten: 'MarketingInvisible',
        yahoo: 'YahooMarketingInvisible',
        amazon: 'AmazonMarketingInvisible'
      }
      const shopInvisibleAuth = {
        rakuten: 'ShopInvisible',
        yahoo: 'YahooShopInvisible',
        amazon: 'AmazonShopInvisible'
      }

      if (
        to.path.indexOf('/shop') > -1 &&
        !(
          store.getters['example/getAllAuthPro']('ShopController') &&
          !store.getters['example/getAllAuthPro'](
            shopInvisibleAuth[to.query.Cpage || 'rakuten']
          )
        )
      ) {
        next({ name: '404' })
      } else if (
        to.path.indexOf('/marketing') > -1 &&
        !(
          store.getters['example/getAllAuthPro']('MarketingController') &&
          !store.getters['example/getAllAuthPro'](
            marketingInvisibleAuth[to.query.Cpage || 'rakuten']
          )
        )
      ) {
        next({ name: '404' })
      } else if (
        to.path.indexOf('/dashboard') > -1 &&
        store.getters['example/getAllAuthPro']('DashboardInvisiable')
      ) {
        // close()
        next({ name: '404' })
      } else {
        next()
      }
    } else {
      // close()
      next({ name: '404' })
    }
  })
})

Router.onError((error) => {
  const pattern = /Loading chunk (\d)+ failed/g
  const isChunkLoadFailed = error.message.match(pattern)
  const targetPath = Router.history.pending.fullPath
  if (isChunkLoadFailed) {
    Router.replace(targetPath)
  }
})
export default Router
