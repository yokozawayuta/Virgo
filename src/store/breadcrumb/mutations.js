import { cloneDeep } from 'lodash'

import router from 'src/router/index.js'

export const handleError = (state, err) => {
  console.log(err)
}

export const setBcParamsByKey = (state, payload) => {
  state.breadcrumbParams[payload.key] = payload.value
}
export const removeBcParamsByKey = (state, payload) => {
  delete state.breadcrumbParams[payload.key]
}

export const replaceBcParamsByObj = (state, payload) => {
  state.breadcrumbParams = payload
}

export const clearBcParams = (state) => {
  state.breadcrumbParams = {}
}

const _getLinkName = (state, path) => {
  return state.path2linkName[path]
}

const _getBreadcrumb = (state, linkName, index = 0) => {
  const arr = state.linkName2Breadcrumb[linkName]
  const isTwoArr = arr.some((item) => item instanceof Array)
  if (isTwoArr) {
    return cloneDeep(arr[index])
  } else {
    return cloneDeep(arr)
  }
}
export const setBc = (state, index = 0) => {
  const route = router.currentRoute.value
  const linkName = _getLinkName(state, route.path)
  const breadcrumb = _getBreadcrumb(state, linkName, index)
  state.breadcrumb = breadcrumb
}

export const refresh = (state) => {
  state.refresh++
}

export const initBc = (state, index = 0) => {
  setBc(state, index)
  refresh(state)
}
export const switchBc = (state, index) => {
  setBc(state, index)
  refresh(state)
}
const _match = (str) => {
  const reg = /{(.*?)}/g
  return (
    str.match(reg)?.map((i) => {
      i = i.replace('{', '')
      i = i.replace('}', '')
      i = i.trim()
      return i
    }) || []
  )
}
const _replaceParams = (item, bcParams) => {
  // label
  const arr = _match(item.label)
  if (arr.length > 0) {
    arr.forEach((param) => {
      const reg = new RegExp(`{(\\s*)${param}(\\s*)}`, 'g')
      item.label = item.label.replace(reg, bcParams[param])
    })
  }
  // linkQuery
  Object.keys(item.linkQuery || {}).forEach((queryParamsKey) => {
    const arr = _match(item.linkQuery[queryParamsKey])
    if (arr.length > 0) {
      arr.forEach((param) => {
        const reg = new RegExp(`{(\\s*)${param}(\\s*)}`, 'g')
        item.linkQuery[queryParamsKey] = item.linkQuery[queryParamsKey].replace(
          reg,
          bcParams[param]
        )
      })
    }
  })
}

export const replaceParams = (state) => {
  const route = router.currentRoute.value
  const market =
    route.query?.Cpage?.replace(
      route.query?.Cpage?.[0],
      route.query?.Cpage?.[0].toUpperCase()
    ) || 'Rakuten'

  setBcParamsByKey(state, { key: 'market', value: market })
  state.breadcrumb.forEach((item) => {
    _replaceParams(item, state.breadcrumbParams)
  })
}

export const replaceBreadcrumbByArr = (state, payload) => {
  state.breadcrumb = payload
}
