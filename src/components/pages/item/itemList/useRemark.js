import { reactive, toRefs } from 'vue'

import { QIcon } from 'quasar'

import { setItemContent } from 'src/api/item'
const useRemark = (options = {}) => {
  const state = reactive({
    market: options.market,
    catalogId: options.catalogId,
    tableData: options.tableData,
    inputValue: '',
    editRemarkStatus: false
  })

  function changeRemarkStatus() {
    state.editRemarkStatus = !state.editRemarkStatus
    if (!state.editRemarkStatus) {
      const params = {
        catalog_id: state.catalogId,
        market: state.market,
        content_arr: []
      }
      state.tableData.forEach((item) => {
        let tagsToString = ''
        if (item.tags) {
          tagsToString = item.tags.reduce((accumulator, currentValue) => {
            return (accumulator += `<el-tag>${currentValue}</el-tag>`)
          }, '')
        }
        params.content_arr.push({
          unique_item_code: item.unique_item_code,
          content: (item.remark || '') + tagsToString
        })
      })
      setItemContent(params).then((res) => {
        options.queryData(options.curPage.value, true)
      })
    }
  }

  function showInput(target, row) {
    row[target] = true
  }

  function closeInput(target, row) {
    row[target] = false
  }

  // function handleInputConfirm(row) {
  //   if (!row.tags) {
  //     row.tags = []
  //   }
  //   if (
  //     state.inputValue.trim() !== '' &&
  //     !row.tags.includes(state.inputValue.trim())
  //   ) {
  //     row.tags.push(state.inputValue.trim())
  //   }

  //   state.inputValue = ''
  //   row.tagsVisible = false
  // }

  // function handleClose(row, key) {
  //   row.tags = row.tags.filter((item) => item !== key)
  // }

  const remarkCol = {
    headerRender(h) {
      if (!state.editRemarkStatus) {
        return (
          <div>
            <span>Remark</span>
            <div style="margin-right:10px">
              <QIcon name="far fa-edit" onClick={changeRemarkStatus}></QIcon>
            </div>
          </div>
        )
      } else {
        return (
          <div>
            <span>Remark</span>
            <div style="margin-right:10px">
              <QIcon name="far fa-save" onClick={changeRemarkStatus}></QIcon>
            </div>
          </div>
        )
      }
    },

    width: 200,
    render(h, row) {
      if (!row.tags) {
        row.tags = []
      }
      // let tags = null
      // if (state.editRemarkStatus) {
      //   tags = row.tags.map((tag, index) => {
      //     return (
      //       <el-tag
      //         key={tag}
      //         closable
      //         disable-transitions={false}
      //         onClose={() => handleClose(row, tag)}
      //       >
      //         {tag}
      //       </el-tag>
      //     )
      //   })
      // } else {
      //   tags = row.tags.map((tag, index) => {
      //     return <el-tag key={tag}>{tag}</el-tag>
      //   })
      // }

      if (!state.editRemarkStatus) {
        return (
          <div>
            <div> {row.remark}</div>
            {/* <div> {tags}</div> */}
          </div>
        )
      } else {
        // let tagAdd = null
        let remarkAdd = null
        if (!row.tagsVisible && !row.remarkVisible) {
          // tagAdd = (
          //   <el-button
          //     class="button-new-tag"
          //     size="small"
          //     onClick={() => showInput('tagsVisible', row)}
          //   >
          //     New Tag
          //   </el-button>
          // )
          remarkAdd = (
            <el-button
              class="button-new-tag"
              size="small"
              onClick={() => showInput('remarkVisible', row)}
            >
              Edit Remark
            </el-button>
          )
        } else if (row.tagsVisible) {
          // tagAdd = (
          //   <el-input
          //     ref="InputRef"
          //     v-model={state.inputValue}
          //     class="w-20"
          //     size="small"
          //     onKeyup={(e) =>
          //       e.key === 'enter' ? () => handleInputConfirm(row) : null
          //     }
          //     onBlur={() => handleInputConfirm(row)}
          //   />
          // )
        } else if (row.remarkVisible) {
          remarkAdd = (
            <el-input
              v-model={row.remark}
              autosize={{ minRows: 1, maxRows: 4 }}
              type="textarea"
              placeholder=" "
              onKeyup={(e) =>
                e.key === 'enter'
                  ? () => closeInput('remarkVisible', row)
                  : null
              }
              onBlur={() => closeInput('remarkVisible', row)}
            />
          )
        }
        return (
          <div>
            <div style="margin-bottom:3px"> {row.remark}</div>
            {/* <div style="margin-bottom:3px"> {tags}</div> */}
            {remarkAdd}
            {/* {tagAdd} */}
          </div>
        )
      }
    }
  }

  // function str2Tags(content) {
  //   const regex = /<el-tag>(.*?)<\/el-tag>/g
  //   const matches = [...content.matchAll(regex)]

  //   const contents = matches.map((match) => match[1])
  //   return contents
  // }

  // function str2Remark(content) {
  //   const regex = /<el-tag>.*?<\/el-tag>/g
  //   return content.replace(regex, '')
  // }
  return {
    ...toRefs(state),
    remarkCol
    // str2Remark,
    // str2Tags
  }
}

export { useRemark }
