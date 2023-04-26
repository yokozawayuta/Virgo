export const clg = ({ commit }, context) => {
  console.log(context)
}

export const filterFolder = ({ commit, state }, context) => {
  const tableData = state.allTableData
  const filtered = tableData.filter((tableData) =>
    tableData.folder.includes(context)
  )
  commit('setTableData', filtered)
}
