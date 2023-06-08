import { useRouter, useRoute } from 'vue-router'

/**
 * 使用“QueryString”生成“url”
 * クエリストリング付きurlを生成する
 * @param {Object} params - 传递给“router”的“parameter” routerに渡すparameter
 */
const generateURL = (params) => {
  const router = useRouter()
  const route = useRoute()

  const location = { ...route, ...params }
  const { href } = router.resolve({ path: location.path, query: location.query })
  // `/v` 是由“quasar”的“publicPath”在“build”时添加的，所以用“replace”将其剪掉
  // build時にquasarのpublicPathにより `/v` が追加されるからreplaceで切り落とす
  return href.replace(/^\/v/, '')
}

export { generateURL }
