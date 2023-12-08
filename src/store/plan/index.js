import { ref } from 'vue'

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

class PlanList {
  constructor() {
    this.list = []
  }

  parserData(data) {
    // const pageData = JSON.parse(data)
    const pageData = data

    // this.list = pageData.results.forEach((page) => {
    this.list = pageData.map((page) => {
      const id = page.id
      // const title = page.properties.title.title[0].plain_text
      const title = page.text
      return { id, title }
    })
  }
}

export const paginationStatusPlanning = ref(new PaginationStatus(5, 1, 0))
export const paginationStatusDone = ref(new PaginationStatus(5, 1, 0))

export const planListPlanning = ref(new PlanList())
export const planListDone = ref(new PlanList())
