const RELOAD_GUARD_KEY = '__asset_reload_guard__'
const RELOAD_ATTEMPT_KEY = '__asset_reload_attempt__'
const RELOAD_GUARD_TTL_MS = 30 * 1000
const RELOAD_ATTEMPT_WINDOW_MS = 10 * 60 * 1000
const MAX_RELOAD_ATTEMPTS_PER_SRC = 2
const RELOAD_TS_PARAM = '__reload_ts'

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
      return shouldRetryMissingAssetReload(src, now)
    }

    const prev = JSON.parse(raw)
    if (prev?.src === src && now - prev.at < RELOAD_GUARD_TTL_MS) {
      return false
    }

    sessionStorage.setItem(RELOAD_GUARD_KEY, JSON.stringify({ src, at: now }))
    return shouldRetryMissingAssetReload(src, now)
  } catch {
    return !isRecentReloadAttempt(now)
  }
}

function shouldRetryMissingAssetReload(src, now) {
  try {
    const raw = sessionStorage.getItem(RELOAD_ATTEMPT_KEY)
    const attempts = raw ? JSON.parse(raw) : {}

    Object.keys(attempts).forEach((key) => {
      const firstAt = Number(attempts[key]?.firstAt || 0)
      if (!firstAt || now - firstAt > RELOAD_ATTEMPT_WINDOW_MS) {
        delete attempts[key]
      }
    })

    const current = attempts[src]
    const count = Number(current?.count || 0)
    if (count >= MAX_RELOAD_ATTEMPTS_PER_SRC) {
      return false
    }

    const firstAt = Number(current?.firstAt || now)
    attempts[src] = { count: count + 1, firstAt }
    sessionStorage.setItem(RELOAD_ATTEMPT_KEY, JSON.stringify(attempts))
    return true
  } catch {
    return true
  }
}

function hasReachedReloadAttemptLimit(src, now) {
  try {
    const raw = sessionStorage.getItem(RELOAD_ATTEMPT_KEY)
    const attempts = raw ? JSON.parse(raw) : {}
    const current = attempts[src]
    const firstAt = Number(current?.firstAt || 0)
    const count = Number(current?.count || 0)

    if (!firstAt || now - firstAt > RELOAD_ATTEMPT_WINDOW_MS) {
      return false
    }

    return count >= MAX_RELOAD_ATTEMPTS_PER_SRC
  } catch {
    return false
  }
}

function reloadWithoutCache() {
  const next = new URL(window.location.href)
  next.searchParams.set(RELOAD_TS_PARAM, `${Date.now()}`)
  window.location.replace(next.toString())
}

function isRecentReloadAttempt(now) {
  try {
    const current = new URL(window.location.href)
    const lastReloadAt = Number(current.searchParams.get(RELOAD_TS_PARAM) || 0)
    return lastReloadAt > 0 && now - lastReloadAt < RELOAD_GUARD_TTL_MS
  } catch {
    return false
  }
}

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

function normalizeBasePath(baseUrl) {
  try {
    const resolved = new URL(baseUrl || '/', window.location.origin)
    const pathname = resolved.pathname || '/'
    if (pathname === '/') {
      return pathname
    }
    return pathname.endsWith('/') ? pathname.slice(0, -1) : pathname
  } catch {
    return '/'
  }
}

function isAppAssetScript(script, baseUrl) {
  if (!(script instanceof HTMLScriptElement)) {
    return false
  }

  const src = script.src || ''
  if (!src) {
    return false
  }

  const scriptUrl = new URL(src, window.location.origin)
  const isSameOrigin = scriptUrl.origin === window.location.origin
  const normalizedBasePath = normalizeBasePath(baseUrl)
  const isAppAsset = scriptUrl.pathname.startsWith(normalizedBasePath)
  return isSameOrigin && isAppAsset
}

/**
 * App本体アセット(script)の読込失敗時に、404なら1回だけリロード復旧するハンドラを作成
 * / 为 App 资源(script)加载失败创建处理器：若 404 则仅触发一次刷新恢复
 * @param {{ baseUrl?: string, onUpgradeDetected?: ({ reload: () => void, src: string }) => void, onUpgradeFailed?: ({ src: string }) => void }} options
 * baseUrl supports absolute URL (e.g. https://ec.nint.jp) and path prefix (e.g. /v).
 * @returns {(event: ErrorEvent) => void}
 */
function createAppAssetScriptErrorHandler(options = {}) {
  const baseUrl = options.baseUrl || '/'
  const onUpgradeDetected =
    typeof options.onUpgradeDetected === 'function'
      ? options.onUpgradeDetected
      : ({ reload }) => reload()
  const onUpgradeFailed =
    typeof options.onUpgradeFailed === 'function'
      ? options.onUpgradeFailed
      : () => {}
  let isReloadScheduled = false
  const failedNotifiedSrcSet = new Set()

  async function processError(event) {
    try {
      if (isReloadScheduled) {
        return
      }

      const script = event.target
      if (!isAppAssetScript(script, baseUrl)) {
        return
      }

      const src = script.src
      const isNotFound = await isScript404(src)
      if (!isNotFound) {
        return
      }

      const canReload = shouldAttemptReload(src)
      if (!canReload) {
        if (
          hasReachedReloadAttemptLimit(src, Date.now()) &&
          !failedNotifiedSrcSet.has(src)
        ) {
          failedNotifiedSrcSet.add(src)
          onUpgradeFailed({ src })
        }
        return
      }

      isReloadScheduled = true
      onUpgradeDetected({ reload: reloadWithoutCache, src })
    } catch (error) {
      console.error(
        '[app-asset-recovery] failed to process script load error',
        error
      )
    }
  }

  return function handleAppAssetScriptError(event) {
    // Keep handler signature void; errors are intentionally swallowed in processError.
    void processError(event)
  }
}

export { createAppAssetScriptErrorHandler }
