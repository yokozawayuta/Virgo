import { $t } from 'boot/i18n.js'

import { getItemInfo } from 'src/api/item'
import { getShopTitle as getShopTitleApi } from 'src/api/shop'
import router from 'src/router/index.js'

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

const _getParams = (breadcrumbItem) => {
  const array = []
  // label
  array.push(..._match(breadcrumbItem.label))

  // linkQuery
  Object.values(breadcrumbItem.linkQuery || {}).forEach((queryParams) => {
    array.push(..._match(queryParams))
  })

  return array
}

const _isMissingParam = (item, bcParams) => {
  return !_getParams(item).every((i) => Object.hasOwnProperty.call(bcParams, i))
}

export const init = ({ state, dispatch, commit }) => {
  const breadcrumb = state.breadcrumb
  const breadcrumbParams = state.breadcrumbParams
  const promiseArr = []
  breadcrumb.forEach((item) => {
    if (_isMissingParam(item, breadcrumbParams)) {
      if (item.initAction) {
        if (Array.isArray(item.initAction)) {
          item.initAction.forEach((iAction) => {
            const promise = dispatch(iAction)
            promiseArr.push(promise)
          })
        } else {
          const promise = dispatch(item.initAction)
          promiseArr.push(promise)
        }
      }
    }
  })
  Promise.all(promiseArr).then(() => {
    commit('replaceParams')
  })
  // .catch(() => {
  //   commit('handleError', 'Missing necessary parameters')
  // })
}

const _getQuery = (key) => {
  const route = router.currentRoute.value
  return route.query?.[key]
}

const _toHump = (name) => {
  return name.replace(/_(\w)/g, function (all, letter) {
    return letter.toUpperCase()
  })
}
const _geneGetFromQuery = (key) => {
  return function ({ commit, state, dispatch }) {
    const data = _getQuery(key)

    const HumpKey = _toHump(key)
    const promise = new Promise((resolve, reject) => {
      if (!data) {
        commit('handleError', 'Missing necessary parameters')
        reject()
      } else {
        commit('setBcParamsByKey', { key: HumpKey, value: data })
        resolve()
      }
    })
    return promise
  }
}

// codes before here are not suggested to edit except import

export const getShopTitle = ({ commit, state, dispatch }) => {
  const platformShopCode = _getQuery('platform_shop_code')
  const market = _getQuery('Cpage') || 'rakuten'

  const promise = new Promise((resolve, reject) => {
    if (!platformShopCode) {
      commit('handleError', 'Missing necessary parameters')
      reject()
      return
    }
    getShopTitleApi({
      market,
      platform_shop_code: decodeURIComponent(platformShopCode)
    })
      .then((res) => {
        commit('setBcParamsByKey', {
          key: 'shopTitle',
          value: res.data.data.shop_title
        })
        resolve()
      })
      .catch(() => {
        reject()
      })
  })
  return promise
}

export const getDate = _geneGetFromQuery('date')

export const getType = ({ commit, state, dispatch }) => {
  const data = _getQuery('type')
  const promise = new Promise((resolve, reject) => {
    if (!data) {
      commit('handleError', 'Missing necessary parameters')
      reject()
    } else {
      const map = {
        title: $t('$addChangeName'),
        price: $t('$shop_tableName5'),
        point: $t('$shop_tableName6'),
        rank: $t('$shop_tableName10'),
        new_item: $t('$shop_tableName11')
      }
      commit('setBcParamsByKey', { key: 'type', value: map[data] })
      resolve()
    }
  })
  return promise
}

export const getType2 = ({ commit, state, dispatch }) => {
  const data = _getQuery('type') || 'price'
  const promise = new Promise((resolve, reject) => {
    const map = {
      title: $t('$shop_change_name'),
      price: $t('$price2'),
      rank: $t('$shop_rank'),
      new_item: $t('$shop_new_item')
    }
    commit('setBcParamsByKey', { key: 'type2', value: map[data] })
    resolve()
  })
  return promise
}

export const getPlatformShopCode = _geneGetFromQuery('platform_shop_code')

export const getUniqueItemCode = _geneGetFromQuery('unique_item_code')

export const getFrom = _geneGetFromQuery('from')

export const getItemTitle = ({ commit, state, dispatch }) => {
  const uniqueItemCode = _getQuery('unique_item_code')
  const market = _getQuery('Cpage') || 'rakuten'
  const promise = new Promise((resolve, reject) => {
    if (!uniqueItemCode) {
      commit('handleError', 'Missing necessary parameters')
      reject()
      return
    }
    getItemInfo({
      market,
      unique_item_codes: [decodeURIComponent(uniqueItemCode)]
    })
      .then((res) => {
        commit('setBcParamsByKey', {
          key: 'itemTitle',
          value: res.data.data.list[0].item_title
        })
        resolve()
      })
      .catch(() => {
        reject()
      })
  })
  return promise
}
export const getTrackType = ({ commit, state, dispatch }) => {
  const data = _getQuery('type') || 'price'
  const promise = new Promise((resolve, reject) => {
    let result = ''
    if (data === 'price') {
      result = $t('$trend_index9')
    } else {
      result = $t('$shop_change_name')
    }

    commit('setBcParamsByKey', { key: 'trackType', value: result })
    resolve()
  })
  return promise
}
