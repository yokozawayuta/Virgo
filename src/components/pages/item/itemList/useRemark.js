import { reactive, toRefs } from 'vue'

import { setItemContent } from '@/api/item'
import { $t } from '@/boot/i18n'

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
            <span>{$t('$comment')}</span>
          </div>
        )
      } else {
        return (
          <div>
            <span>{$t('$comment')}</span>
          </div>
        )
      }
    },

    width: 200,
    sortable: 'custom',
    prop: 'content',
    render(h, row) {
      if (!state.editRemarkStatus) {
        return (
          <div>
            <div> {row.remark}</div>
          </div>
        )
      } else {
        return (
          <div>
            <el-input
              v-model={row.remark}
              autosize={{ minRows: 1, maxRows: 4 }}
              type="textarea"
              placeholder=" "
            />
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
    remarkCol,
    changeRemarkStatus
    // str2Remark,
    // str2Tags
  }
}

export { useRemark }
