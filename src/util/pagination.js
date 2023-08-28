import { reactive, onMounted, toRefs, watchEffect } from 'vue'

import { ElMessage } from 'element-plus'

import { $t } from 'src/boot/i18n'
import { filterParams } from 'src/util/diff'

/**
 * mixPaginationが不具合多すぎるので代替として用意した。
 * 目前的mixPagination有一个未知的bug，所以我准备了一个替代方案。
 * 条件分支是“尽可能”匹配的，所以应该酌情合并。
 * 現在のmixPaginationには不明な不具合があるので代替を用意した。
 * IFは『なるべく』合わせてあるので適宜以降するなり直ったら統合するなりすべし
 * @param {Object} options - parameter
 * @param {Function} option.apiFunc - request method {require}
 * @param {Function} option.resultFunc - formatter {optional}
 * @param {Object} option.params - api params {default {}}
 * @param {number} option.pageSize - pageSize {default 20}
 * @param {number} option.page - page {default 1}
 * @param {boolean} option.cancelMountedQuery - cancelMountedQuery {default false}
 */
const usePagination = (options = {}) => {
  console.log(123123)
  const state = reactive({
    loading: false,
    result: [],
    pageSize: options?.pageSize || 20,
    curPage: options?.page || 1,
    totalNum: 0,
    totalPage: 0
  })

  const onError = (error) => {
    ElMessage.error(error?.message || $t('$stat_no_data'))
  }

  const fetchData = (page = state.page, pageSize = state.pageSize) => {
    state.loading = true
    const { apiFunc, resultFunc = (data) => data, params = {} } = options

    apiFunc({
      ...filterParams(structuredClone(params)),
      page,
      page_size: pageSize
    })
      .then((response) => {
        const { data } = response
        if (data.code !== 20000) {
          return (options?.onError ?? onError)(data)
        }

        state.result = resultFunc(data.data.list)
        state.totalNum = data.data.total_num
        // state.curPage = data.data.cur_page
        state.pageSize = pageSize
        state.totalPage = Math.ceil(state.totalNum / state.pageSize)
      })
      .finally(() => {
        state.loading = false
      })
  }

  onMounted(() => {
    if (!options?.cancelMountedQuery) fetchData(1, state.pageSize)
  })

  watchEffect(() => {
    fetchData(state.curPage, state.pageSize)
  })

  return {
    ...toRefs(state),
    fetchData
  }
}

export { usePagination }
