export const setDataPlanning = (state, data) => {
  state.planListPlanning = data
}

export const setDataDone = (state, data) => {
  state.planListDone = data
}

export const setSizePlanning = (state, size) => {
  state.paginationStatusPlanning.totalSize = size
}

export const setSizeDone = (state, size) => {
  state.paginationStatusDone.totalSize = size
}

export const setCurrentPagePlanning = (state, pageNum) => {
  state.paginationStatusPlanning.currentPage = pageNum
}

export const setCurrentPageDone = (state, pageNum) => {
  state.paginationStatusDone.currentPage = pageNum
}

export const setHeader = (state, page) => {
  state.contentHeader.label = page.label
  state.contentHeader.title = page.title
  state.contentHeader.date = page.date
}

export const loading = (state, payload) => {
  state.isLoading = payload
}

export const initBlock = (state, text) => {
  state.contentBlocks = [text]
}

export const addBlock = (state, block) => {
  state.contentBlocks.push(block)
}

/**
 * @param {FBInfo} newFBInfo
 */
export const setCurFBInfo = (state, newFBInfo) => {
  /**
   * @type {PageInfo} currentPlan
   */
  let currentPlan
  if (state.currentPlanInfo.type === 'Planing') {
    currentPlan = state.planListPlanning.find(
      (plan) => plan.id === state.currentPlanInfo.pageID
    )
  } else {
    currentPlan = state.planListDone.find(
      (plan) => plan.id === state.currentPlanInfo.pageID
    )
  }
  if (!currentPlan) {
    return
  }
  if ('goodCount' in newFBInfo) {
    currentPlan.goodCount = newFBInfo.goodCount
  }
  if ('badCount' in newFBInfo) {
    currentPlan.badCount = newFBInfo.badCount
  }
  if ('currentFB' in newFBInfo) {
    currentPlan.currentFB = newFBInfo.currentFB
  }
}

export const setPageFBInfo = (state, newFBInfo) => {
  if ('goodCount' in newFBInfo) {
    newFBInfo.page.goodCount = newFBInfo.goodCount
  }
  if ('badCount' in newFBInfo) {
    newFBInfo.page.badCount = newFBInfo.badCount
  }
  if ('currentFB' in newFBInfo) {
    newFBInfo.page.currentFB = newFBInfo.currentFB
  }
}

export const setIsUpdating = (state, newStatus) => {
  state.isUpdating = newStatus
}

export const setUnreadCount = (state, newCount) => {
  state.unreadCount = newCount
}

export const setPageRead = (state, page) => {
  page.isRead = true
}
