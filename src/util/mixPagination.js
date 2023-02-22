import { reactive, onMounted, watch, toRefs, ref, toRaw } from 'vue'

/*
    option = {
        apiFunc,
        step, // 真假分页边界
        params: {}, // 除page pageSize之外的参数，
        initPageSize: 20,
        initPage: 1,
        formatter: func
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

  const queryData = (curPage, isFocus) => {
    state.loading = true
    const step = options.step
    const sliceFrom =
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
      state.loading = false
    } else {
      // mix分页提前获取数据
      let handlePageSize = 0
      if (step) {
        handlePageSize = state.pageSize * step
      } else {
        handlePageSize = state.pageSize
      }
      console.log(options.params, 6456464)
      options
        .apiFunc({
          page: parseInt(curPage / (step + 1) + 1),
          page_size: handlePageSize,
          ...toRaw(options.params)
        })
        .then((res) => {
          if (res.data.code === 20000) {
            const resData = res.data.data
            if (options.formatter) {
              totalData.value = options.formatter(resData.list)
            } else {
              totalData.value = resData.list
            }
            state.curPage = curPage
            state.resData = res.data.data
            state.totalNum = resData.total_num
            state.result = totalData.value.slice(
              sliceFrom,
              sliceFrom + state.pageSize
            )

            oldPage.value = resData.cur_page
          }
        })
        .finally(() => {
          state.loading = false
        })
    }
  }

  onMounted(() => {
    queryData(1)
  })

  watch(
    () => state.curPage,
    (newVal) => {
      queryData(newVal)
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
