// import { useRoute } from 'vue-router'
// import { cloneDeep } from 'lodash'
// const route = useRoute()

// const _getLinkName = (state, path) => {
//   return state.path2linkName[path]
// }

// const _getBreadcrumb = (state, linkName) => {
//   const arr = state.linkName2Breadcrumb[linkName]
//   const isTwoArr = arr => arr.some(item => item instanceof Array)
//   if (isTwoArr) {
//     return cloneDeep(arr[0])
//   } else {
//     return cloneDeep(arr)
//   }
// }

// const _replaceParams = (state, breadcrumb) => {
//   breadcrumb.forEach(item => {
//     // label
//     const arr = _match(item.label)
//     if (arr.length > 0) {
//       item.label = state.breadcrumbParams[arr[0]]
//     }
//     // linkQuery
//     Object.keys(item.linkQuery).forEach(queryParamsKey => {
//       const arr = _match(item.linkQuery[queryParamsKey])
//       if (arr.length > 0) {
//         item.linkQuery[queryParamsKey] = state.breadcrumbParams[arr[0]]
//       }
//     })
//   })
// }

// const _match = (str) => {
//   const reg = /{(.*?)}/
//   return str.match(reg).map(i => {
//     i.replace('{', '')
//     i.replace('}', '')
//     return i
//   })
// }

// const _getParams = (breadcrumb) => {
//   const array = []
//   breadcrumb.forEach(item => {
//     // label
//     array.push(..._match(item.label))

//     // linkQuery
//     Object.values(item.linkQuery).forEach(queryParams => {
//       array.push(..._match(queryParams))
//     })
//   })
//   return array
// }

// export const getBreadcrumb = state => {
//   const linkName = _getLinkName(state, route.path)
//   const breadcrumb = _getBreadcrumb(state, linkName)
//   return _replaceParams(state, breadcrumb)
// }

// export const isMissingParam = state => {
//   const linkName = _getLinkName(state, route.path)
//   const breadcrumb = _getBreadcrumb(state, linkName)
//   return !_getParams(breadcrumb).every(i => Object.hasOwnProperty.call(state.breadcrumbParams, i))
// }
