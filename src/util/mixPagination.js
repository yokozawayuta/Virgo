import { reactive, onMounted, watch, toRefs, ref } from 'vue'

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
    if (
      step &&
      totalData.value.length > 0 &&
      parseInt(curPage / (step + 1)) === parseInt(oldPage.value / (step + 1)) && !isFocus
    ) {
      // 假分页
      const sliceFrom = ((curPage % (step + 1)) - 1) * state.pageSize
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
      console.log(options.params, 465646)
      options
        .apiFunc({
          page: curPage,
          pageSize: handlePageSize,
          ...options.params
        })
        .then((res) => {
          if (res.data.code === 20000) {
            const resData = res.data.data
            if (options.formatter) {
              totalData.value = options.formatter(resData.list)
            } else {
              totalData.value = resData.list
            }
            state.curPage = resData.cur_page
            state.resData = res.data.data
            state.totalNum = resData.total_num
            state.result = totalData.value.slice(0, state.pageSize)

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
