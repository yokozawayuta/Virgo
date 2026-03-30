import {
  createRouter,
  createMemoryHistory,
  createWebHistory,
  createWebHashHistory
} from 'vue-router'

import routes from './routes'

import { getCatalogs, getItemList } from '@/api/item'
import store from '@/store/index.js'
import {
  buildKeywordAnalysisQuery,
  KEYWORD_ANALYSIS_TOKEN_QUERY_KEY,
  resolveKeywordAnalysisQuery
} from '@/util/keywordAnalysisToken'

// import { open, close } from '@/util/loading.js'
/*
 * If not building with SSR mode, you can
 * directly export the Router instantiation;
 *
 * The function below can be async too; either use
 * async/await or return a Promise which resolves
 * with the Router instance.
 */

const createHistory = process.env.SERVER
  ? createMemoryHistory
  : process.env.VUE_ROUTER_MODE === 'history'
  ? createWebHistory
  : createWebHashHistory

const KEYWORD_ACCESS_CHECK_PAGE_SIZE = 1000

const normalizeQueryValue = (value) => (Array.isArray(value) ? value[0] : value)

const decodeQueryValue = (value) => {
  const normalizedValue = normalizeQueryValue(value)
  if (!normalizedValue) return ''
  try {
    return decodeURIComponent(normalizedValue)
  } catch (e) {
    return normalizedValue
  }
}

const buildKeywordAnalysisFallbackQuery = (query = {}) => {
  const resolvedQuery = resolveKeywordAnalysisQuery(query)
  return Object.fromEntries(
    Object.entries({
      Cpage: normalizeQueryValue(resolvedQuery.Cpage) || normalizeQueryValue(query.Cpage),
      catalogId: normalizeQueryValue(resolvedQuery.catalogId),
      unique_item_code:
        normalizeQueryValue(resolvedQuery.unique_item_code) ||
        normalizeQueryValue(resolvedQuery.unique_item_codes),
      platform_shop_code: normalizeQueryValue(resolvedQuery.platform_shop_code),
      item_code: normalizeQueryValue(resolvedQuery.item_code),
      type_local: normalizeQueryValue(resolvedQuery.type_local)
    }).filter(([, value]) => value !== undefined && value !== null && value !== '')
  )
}

const canAccessKeywordAnalysis = async (query = {}) => {
  const resolvedQuery = resolveKeywordAnalysisQuery(query)
  const market = normalizeQueryValue(resolvedQuery.Cpage) || 'rakuten'
  const uniqueItemCode = decodeQueryValue(
    normalizeQueryValue(resolvedQuery.unique_item_code) ||
      normalizeQueryValue(resolvedQuery.unique_item_codes)
  )
  if (!uniqueItemCode) return false

  const { data: folderRes } = await getCatalogs({
    market,
    need_count: 0
  })
  const folders = folderRes?.data?.list || []
  if (!folders.length) return false

  const routeCatalogId = normalizeQueryValue(resolvedQuery.catalogId)
  const targetCatalogId =
    routeCatalogId === undefined || routeCatalogId === null || routeCatalogId === ''
      ? '0'
      : String(routeCatalogId)

  const targetFolders =
    targetCatalogId !== '0'
      ? folders.filter((folder) => String(folder.catalog_id) === targetCatalogId)
      : folders

  if (!targetFolders.length) return false

  for (const folder of targetFolders) {
    const { data: itemRes } = await getItemList({
      market,
      catalog_id: folder.catalog_id,
      page: 1,
      page_size: KEYWORD_ACCESS_CHECK_PAGE_SIZE
    })
    const items = itemRes?.data?.list || []
    if (Array.isArray(items) && items.some((item) => item.unique_item_code === uniqueItemCode)) {
      return true
    }
  }

  return false
}

const Router = createRouter({
  scrollBehavior: () => ({ left: 0, top: 0 }),
  routes,

  // Leave this as is and make changes in quasar.conf.js instead!
  // quasar.conf.js -> build -> vueRouterMode
  // quasar.conf.js -> build -> publicPath
  history: createHistory(
    process.env.MODE === 'ssr' ? void 0 : process.env.VUE_ROUTER_BASE
  )
})
// 路由守卫
Router.beforeEach(async (to, from, next) => {
  // open()
  if (to.meta.title) {
    document.title = to.meta.title + '- Nint'
  }
  store.commit('example/resetError')
  const market = ['rakuten', 'yahoo', 'amazon']
  const tokenizedRouteQuery =
    to.name === 'itemKeywordAnalysis' ||
    to.name === 'itemKeywordApearDetail'
      ? resolveKeywordAnalysisQuery(to.query)
      : null
  const routeMarket = normalizeQueryValue(
    tokenizedRouteQuery?.Cpage || to.query.Cpage
  )
  if (routeMarket && !market.includes(routeMarket)) {
    // close()
    next({ name: '404' })
    return
  }

  if (to.name === 'itemKeywordAnalysis') {
    const tokenizedQuery = buildKeywordAnalysisQuery(tokenizedRouteQuery || to.query)
    const incomingToken = normalizeQueryValue(
      to.query?.[KEYWORD_ANALYSIS_TOKEN_QUERY_KEY]
    )
    const targetToken = normalizeQueryValue(
      tokenizedQuery?.[KEYWORD_ANALYSIS_TOKEN_QUERY_KEY]
    )
    const hasOnlyToken = Object.keys(to.query || {}).every(
      (key) => key === KEYWORD_ANALYSIS_TOKEN_QUERY_KEY
    )
    if (
      Object.keys(tokenizedQuery).length > 0 &&
      (!incomingToken || !hasOnlyToken || incomingToken !== targetToken)
    ) {
      next({
        name: 'itemKeywordAnalysis',
        query: tokenizedQuery,
        replace: true
      })
      return
    }

    try {
      const hasAccess = await canAccessKeywordAnalysis(to.query)
      if (!hasAccess) {
        next({
          name: 'itemRankTrend',
          query: buildKeywordAnalysisFallbackQuery(to.query)
        })
        return
      }
    } catch (e) {
      console.error('[ERROR] keywordAnalysis access check failed:', e)
      next({
        name: 'itemRankTrend',
        query: buildKeywordAnalysisFallbackQuery(to.query)
      })
      return
    }
  }

  if (to.name === 'itemKeywordApearDetail') {
    const tokenizedQuery = buildKeywordAnalysisQuery(tokenizedRouteQuery || to.query)
    const incomingToken = normalizeQueryValue(
      to.query?.[KEYWORD_ANALYSIS_TOKEN_QUERY_KEY]
    )
    const targetToken = normalizeQueryValue(
      tokenizedQuery?.[KEYWORD_ANALYSIS_TOKEN_QUERY_KEY]
    )
    const hasOnlyToken = Object.keys(to.query || {}).every(
      (key) => key === KEYWORD_ANALYSIS_TOKEN_QUERY_KEY
    )

    if (
      Object.keys(tokenizedQuery).length > 0 &&
      (!incomingToken || !hasOnlyToken || incomingToken !== targetToken)
    ) {
      next({
        name: 'itemKeywordApearDetail',
        query: tokenizedQuery,
        replace: true
      })
      return
    }
  }

  next()
})

Router.onError((error) => {
  const pattern = /Loading chunk (\d)+ failed/g
  const isChunkLoadFailed = error.message.match(pattern)
  const targetPath = Router.history.pending.fullPath
  if (isChunkLoadFailed) {
    Router.replace(targetPath)
  }
})
export default Router
