import { useRouter, useRoute } from 'vue-router'

/**
 * クエリストリング付きurlを生成する
 * @param {Object} params - routerに渡すparameter
 */
const generateURL = (params) => {
  const router = useRouter()
  const route = useRoute()

  const location = { ...route, ...params }
  const { href } = router.resolve({ path: location.path, query: location.query })
  // build時にquasarのpublicPathにより `/v` が追加されるからreplaceで切り落とす
  return href.replace(/^\/v/, '')
}

export { generateURL }
