export const setRenameCondition = ({ commit }, array) => {
  commit('setRenameCondition', array)
}

export const openRenameForm = ({ commit }, num) => {
  commit('openRenameForm', num)
}

export const closeRenameForm = ({ commit }, num) => {
  commit('closeRenameForm', num)
}
