export const getIsOpen = (state) => (index) => {
  return !state.openedRenameCondition.includes(index)
}
