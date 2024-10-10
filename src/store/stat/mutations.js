export const setRenameCondition = (state, array) => {
  state.openedRenameCondition = array
}

export const openRenameForm = (state, num) => {
  state.openedRenameCondition.push(num)
}

export const closeRenameForm = (state, num) => {
  const index = state.openedRenameCondition.indexOf(num)
  if (index > -1) {
    state.openedRenameCondition.splice(index, 1)
  }
}
