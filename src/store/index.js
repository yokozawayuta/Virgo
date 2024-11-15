import { createStore } from 'vuex'
import createPersistedState from 'vuex-persistedstate'

import breadcrumb from './breadcrumb'
import item from './item'
import lang from './lang'
import example from './module-example'
import plan from './plan'
import stat from './stat'

// import example from './module-example'

/*
 * If not building with SSR mode, you can
 * directly export the Store instantiation;
 *
 * The function below can be async too; either use
 * async/await or return a Promise which resolves
 * with the Store instance.
 */

const Store = createStore({
  modules: {
    example,
    item,
    breadcrumb,
    plan,
    stat,
    lang
  },

  // enable strict mode (adds overhead!)
  // for dev mode and --debug builds only
  strict: process.env.DEBUGGING,

  plugins: [
    createPersistedState({
      paths: ['lang']
    })
  ]
})

export default Store
