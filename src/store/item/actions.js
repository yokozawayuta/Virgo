export const clg = ({ commit }, context) => {
  console.log(context)
}

// 検索条件ダイアログ
export const setRenameCondition = ({ commit }, array) => {
  commit('setRenameCondition', array)
}
