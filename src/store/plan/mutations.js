export const parserDataPlanning = (state, data) => {
  // state.planListPlanning = data.map((page) => {
  //   const id = page.id
  //   const title = page.text
  //   return { id, title }
  // })
  state.planListPlanning = data.results.map((page) => {
    const id = page.id
    const title = page.properties.title.title[0].plain_text
    const date = page.properties.publishAt.date.start
    const label = page.properties.label.select.name
    return { id, title, date, label }
  })
}

export const parserDataDone = (state, data) => {
  // state.planListDone = data.map((page) => {
  //   const id = page.id
  //   const title = page.text
  //   return { id, title }
  // })
  state.planListDone = data.results.map((page) => {
    const id = page.id
    const title = page.properties.title.title[0].plain_text
    const date = page.properties.publishAt.date.start
    const label = page.properties.label.select.name
    return { id, title, date, label }
  })
}

export const setSizePlanning = (state, size) => {
  state.paginationStatusPlanning.totalSize = size
}

export const setSizeDone = (state, size) => {
  state.paginationStatusDone.totalSize = size
}

export const setCurrentPagePlanning = (state, page) => {
  state.paginationStatusPlanning.currentPage = page
}

export const setCurrentPageDone = (state, page) => {
  state.paginationStatusDone.currentPage = page
}
