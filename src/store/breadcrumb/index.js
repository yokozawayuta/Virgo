import * as actions from './action'
import * as getters from './getters'
import * as mutations from './mutations'
import state from './state'

export default {
  namespaced: true,
  getters,
  mutations,
  actions,
  state
}
