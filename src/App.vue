<template>
  <router-view />
</template>

<script>
import { defineComponent, onMounted } from 'vue'

import { ElMessage } from 'element-plus'

const RELOAD_GUARD_KEY = '__asset_reload_guard__'
const RELOAD_GUARD_TTL_MS = 30 * 1000
let isReloadScheduled = false

function withCacheBust(url) {
  const parsed = new URL(url, window.location.origin)
  parsed.searchParams.set('__cb', `${Date.now()}`)
  return parsed.toString()
}

function shouldAttemptReload(src) {
  const now = Date.now()
  try {
    const raw = sessionStorage.getItem(RELOAD_GUARD_KEY)
    if (!raw) {
      sessionStorage.setItem(RELOAD_GUARD_KEY, JSON.stringify({ src, at: now }))
      return true
    }

    const prev = JSON.parse(raw)
    if (prev?.src === src && now - prev.at < RELOAD_GUARD_TTL_MS) {
      return false
    }

    sessionStorage.setItem(RELOAD_GUARD_KEY, JSON.stringify({ src, at: now }))
    return true
  } catch {
    return true
  }
}

function reloadWithoutCache() {
  const next = new URL(window.location.href)
  next.searchParams.set('__reload_ts', `${Date.now()}`)
  window.location.replace(next.toString())
}
/**
 * 判断js资源是否返回404状态码
 * @param url
 * @return {Promise<any>}
 */
async function isScript404(url) {
  try {
    const response = await fetch(withCacheBust(url), {
      method: 'HEAD',
      cache: 'no-store'
    })
    return response.status === 404
  } catch {
    return false
  }
}

/**
 * 处理错误函数
 * @param e
 */
async function handleError(e) {
  const script = e.target
  if (!(script instanceof HTMLScriptElement)) {
    return
  }

  const src = script.src || ''
  if (!src) {
    return
  }

  const scriptUrl = new URL(src, window.location.origin)
  const isSameOrigin = scriptUrl.origin === window.location.origin
  const isAppAsset = scriptUrl.pathname.startsWith(process.env.BASEURL || '/')
  if (!isSameOrigin || !isAppAsset || isReloadScheduled) {
    return
  }

  // js资源网络请求失败
  const isNotFound = await isScript404(src)
  if (!isNotFound || !shouldAttemptReload(src)) {
    return
  }

  isReloadScheduled = true
  ElMessage({
    message: '新しいバージョンが見つかりました。アップグレード中....',
    duration: 3000,
    type: 'warning',
    onClose: reloadWithoutCache
  })
}

// 绑定事件
window.addEventListener('error', handleError, true)

export default defineComponent({
  name: 'App',
  setup(prop, { emit }) {
    function loadChatbotScript() {
      const script = document.createElement('script')
      script.type = 'module'
      if (process.env.ENV === 'prod' || process.env.ENV === 'pre') {
        script.src = 'https://d14ifumrc50y8y.cloudfront.net/chatbot-element.js'
      } else {
        script.src = 'https://di8go1g6kfsza.cloudfront.net/chatbot-element.js'
      }
      // スクリプトエラー時のハンドラーを設定
      script.onerror = handleError
      document.body.appendChild(script)
    }

    onMounted(() => {
      loadChatbotScript()
    })
  }
})
</script>
