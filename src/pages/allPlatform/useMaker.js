import { toRefs, reactive } from 'vue'

import { searchMaker } from 'src/api/statAll.js'
function useMaker(condition) {
  const state = reactive({
    makerLoading: false,
    makerOptions: []
  })
  function clearMakerValue() {
    delete condition.value.maker_title
    delete condition.value.maker_id
  }
  function clearOption() {
    state.makerOptions = []
  }

  function remoteMaker(value) {
    if (value.length < 2) {
      return
    }

    state.makerLoading = true
    const params = {
      maker_title: value.trim(),
      market: 'rakuten'
    }
    state.makerOptions = []
    searchMaker(params)
      .then((res) => {
        if (res.data.code === 20000) {
          const list = res.data.data.list
          list.forEach((item) => {
            state.makerOptions.push({
              label: item.maker_title,
              value: item.maker_title,
              id: item.maker_id,
              inner: setHightLight(item.maker_title, value.trim())
            })
          })
        }
      })
      .finally(() => {
        state.makerLoading = false
      })
  }

  function setHightLight(label, keyword) {
    // 空返回原数组
    if (!keyword) {
      return label
    }
    const reg = new RegExp(keyword, 'gi')
    function replaceString(item) {
      return `<span style="font-weight: 700; color: #454545">${item}</span>`
    }
    if (label.match(reg)) {
      // 为了不影响原始name，我们这里给item重新设置一个parseName，模板中显示的是parseName
      return label.replace(reg, replaceString)
    } else {
      return label
    }
  }
  return {
    ...toRefs(state),
    remoteMaker,
    clearOption,
    clearMakerValue
  }
}
export { useMaker }
