export default () => ({
  paginationStatusPlanning: { pageSize: 10, currentPage: 1 },
  paginationStatusDone: { pageSize: 10, currentPage: 1 },
  planListPlanning: [],
  planListDone: [],
  contentHeader: { label: '', title: '', date: '' },
  contentBlocks: [],
  // default: blue, success: green, warning: yellow
  tagMap: { データ精度: '', 新機能: 'success', 改善: 'warning' },
  // set default size as 400px
  contentSize: '400px'
})
