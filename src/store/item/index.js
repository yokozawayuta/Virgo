// import { createStore } from 'vuex'
import state from './state'
import * as getters from './getters'
import * as mutations from './mutations'
import * as actions from './actions'

// export default {
//   namespaced: true,
//   getters,
//   mutations,
//   actions,
//   state
// }
// const store = {
//   namespaced: true,
//   getters,
//   mutations,
//   actions,
//   state
// }
// export default store
// const store = createStore({
//   // namespaced: true,
//   state,
//   mutations,
//   actions,
//   getters
// })
// export default store
export default {
  namespaced: true,
  getters,
  mutations,
  actions,
  state
}
