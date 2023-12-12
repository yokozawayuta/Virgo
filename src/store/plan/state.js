class PaginationStatus {
  constructor(pageSize, currentPage, totalSize) {
    this.pageSize = pageSize
    this.currentPage = currentPage
    this.totalSize = totalSize
  }

  currentChange(e) {
    this.currentPage = e
  }
}

export default () => ({
  paginationStatusPlanning: new PaginationStatus(10, 1, 0),
  paginationStatusDone: new PaginationStatus(10, 1, 0),
  planListPlanning: [],
  planListDone: []
})
