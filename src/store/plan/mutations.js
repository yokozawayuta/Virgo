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

export const initBlock = (state, text) => {
  state.contentBlocks = [text]
}

export const addBlock = (state, block) => {
  state.contentBlocks.push(block)
}

export const setContentSize = (state, sizeNum) => {
  state.contentSize = `${sizeNum}px`
}
