import { cloneDeep } from 'lodash'
import { reactive, onMounted, watch, toRefs, ref, toRaw } from 'vue'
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
  console.log('useMIXPagination Start')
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
    console.log('start')
    state.loading = true
    const step = options.step
    let sliceFrom =
      (curPage % step ? (curPage % step) - 1 : step - 1) * state.pageSize
    if (
      step &&
      totalData.value.length > 0 &&
      parseInt(curPage / (step + 1) + 1) === oldPage.value &&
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

      state.loading = false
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
          page: parseInt(curPage / (step + 1) + 1),
          page_size: handlePageSize,
          ...toRaw(options.params)
        })
        .then((res) => {
          console.log(res)
          if (res.data.code === 20000) {
            const resData = res.data.data
            console.log(resData)
            totalData.value = resData.list
            state.resData = res.data.data

            if (curPage * state.pageSize <= resData.total_num) {
              state.curPage = curPage
            } else {
              // 如果总数减少，默认去最后一页
              if (state.curPage !== parseInt(resData.total_num / state.pageSize) + 1) {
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
        .finally(() => {
          state.loading = false
        })
    }
  }

  onMounted(() => {
    if (!options.cancelMountedQuery) {
      console.log('OnMounted 1 start')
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
    queryData
  }
}

export { useMixPagination }
