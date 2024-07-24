export const getLengthPlanning = (state) => {
  return state.planListPlanning.length
}

export const getLengthDone = (state) => {
  return state.planListDone.length
}

export const getPageSizePlanning = (state) => {
  return state.paginationStatusPlanning.pageSize
}

export const getPageSizeDone = (state) => {
  return state.paginationStatusDone.pageSize
}

export const getTagType = (state) => {
  return state.tagMap
}

export const getSliceInfoPlanning = (state) => {
  const begin =
    (state.paginationStatusPlanning.currentPage - 1) *
    state.paginationStatusPlanning.pageSize
  const end =
    state.paginationStatusPlanning.currentPage *
    state.paginationStatusPlanning.pageSize
  return { begin, end }
}

export const getSliceInfoDone = (state) => {
  const begin =
    (state.paginationStatusDone.currentPage - 1) *
    state.paginationStatusDone.pageSize
  const end =
    state.paginationStatusDone.currentPage * state.paginationStatusDone.pageSize
  return { begin, end }
}

export const getLoading = (state) => {
  return state.isLoading
}

export const getIsUpdating = (state) => {
  return state.isUpdating
}

export const getUnreadCount = (state) => {
  return state.unreadCount
}

// export const getContentBlocks = (state) => {
//     return state.contentBlocks
// }
