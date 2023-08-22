import { reactive, onMounted, watch, toRefs, ref, toRaw } from 'vue'

import { cloneDeep } from 'lodash'
/*
    option = {
        apiFunc,
        step, // 真假分页边界
        params: {}, // 除page pageSize之外的参数，
        initPageSize: 20,
        initPage: 1,
        resultFunc: func  一般传format,
        cancelMountedQuery: true // 是否在这里的onMounted执行，否则手动执行queryData(1,true)
    }
 */
function useMixPagination(options) {
  const state = reactive({
    loading: false,
    result: [],
    pageSize: options.initPageSize || 20,
    curPage: options.initPage || 1,
    totalNum: 0,
    resData: {}
  })

  const oldPage = ref(0)
  const totalData = ref([])
  let isTotalLessFlag = false

  const queryData = (curPage, isFocus) => {
    if (state.loading === false) {
      state.loading = true
    }
    console.log(state.loading, 1)
    const step = options.step
    let sliceFrom =
      (curPage % step ? (curPage % step) - 1 : step - 1) * state.pageSize
    if (
      step &&
      totalData.value.length > 0 &&
      parseInt((curPage - 1) / step + 1) === oldPage.value &&
      !isFocus
    ) {
      // 假分页
      state.result = totalData.value.slice(
        sliceFrom,
        sliceFrom + state.pageSize
      )

      if (options.resultFunc) {
        const data = cloneDeep(state.result)
        state.result = options.resultFunc(data)
      }
      if (state.loading === true) {
        state.loading = false
      }
    } else {
      // mix分页提前获取数据
      let handlePageSize = 0
      if (step) {
        handlePageSize = state.pageSize * step
      } else {
        handlePageSize = state.pageSize
      }
      options
        .apiFunc({
          page: parseInt((curPage - 1) / step + 1),
          page_size: handlePageSize,
          ...toRaw(options.params)
        })
        .then((res) => {
          if (res.data.code === 20000) {
            const resData = res.data.data
            totalData.value = resData.list
            state.resData = res.data.data

            if (curPage * state.pageSize <= resData.total_num) {
              state.curPage = curPage
            } else {
              // 如果总数减少，默认去最后一页
              if (
                state.curPage !==
                parseInt(resData.total_num / state.pageSize) + 1
              ) {
                isTotalLessFlag = true
              }
              state.curPage = parseInt(resData.total_num / state.pageSize) + 1
              sliceFrom =
                (curPage % step ? (curPage % step) - 1 : step - 1) *
                state.pageSize
            }
            state.result = totalData.value.slice(
              sliceFrom,
              sliceFrom + state.pageSize
            )

            if (options.resultFunc) {
              const data = cloneDeep(state.result)
              state.result = options.resultFunc(data)
            }

            state.totalNum = resData.total_num
            oldPage.value = resData.cur_page
          }
        })
        .catch(() => {})
        .finally(() => {
          if (state.loading === true) {
            state.loading = false
          }
        })
    }
  }

  onMounted(() => {
    if (!options.cancelMountedQuery) {
      queryData(1)
    }
  })

  watch(
    () => state.curPage,
    (newVal) => {
      if (!isTotalLessFlag) {
        queryData(newVal)
      } else {
        isTotalLessFlag = false
      }
    }
  )
  watch(
    () => state.pageSize,
    (newVal) => {
      queryData(newVal)
    }
  )

  return {
    ...toRefs(state),
    queryData,
    totalData
  }
}

export { useMixPagination }
