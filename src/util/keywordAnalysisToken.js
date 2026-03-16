import LZString from 'lz-string'

const TOKEN_QUERY_KEY = 'token'
const TOKEN_VERSION = 1
const TOKEN_SECRET = 'nint-keyword-analysis-token-v1'

const KEYWORD_ANALYSIS_KEYS = [
  'Cpage',
  'catalogId',
  'unique_item_code',
  'platform_shop_code',
  'item_code',
  'type_local',
  'catalogTitle',
  'tab',
  'kw'
]

const normalizeQueryValue = (value) => (Array.isArray(value) ? value[0] : value)

const hasValue = (value) => value !== undefined && value !== null && value !== ''

const toUtf8Base64 = (value) => {
  try {
    if (typeof btoa === 'function') {
      const bytes = new TextEncoder().encode(value)
      let binary = ''
      bytes.forEach((byte) => {
        binary += String.fromCharCode(byte)
      })
      return btoa(binary)
    }
    if (typeof Buffer !== 'undefined') {
      return Buffer.from(value, 'utf-8').toString('base64')
    }
    return ''
  } catch (e) {
    return ''
  }
}

const fromUtf8Base64 = (value) => {
  try {
    if (typeof atob === 'function') {
      const binary = atob(value)
      const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0))
      return new TextDecoder().decode(bytes)
    }
    if (typeof Buffer !== 'undefined') {
      return Buffer.from(value, 'base64').toString('utf-8')
    }
    return ''
  } catch (e) {
    return ''
  }
}

const xorWithSecret = (value) => {
  if (!value) return ''
  const secretLength = TOKEN_SECRET.length
  return value
    .split('')
    .map((char, index) =>
      String.fromCharCode(
        char.charCodeAt(0) ^
          TOKEN_SECRET.charCodeAt(index % secretLength)
      )
    )
    .join('')
}

const pickKeywordAnalysisPayload = (source = {}) => {
  const uniqueItemCode =
    normalizeQueryValue(source.unique_item_code) ||
    normalizeQueryValue(source.unique_item_codes)

  const payload = {
    Cpage: normalizeQueryValue(source.Cpage),
    catalogId: normalizeQueryValue(source.catalogId),
    unique_item_code: uniqueItemCode,
    platform_shop_code: normalizeQueryValue(source.platform_shop_code),
    item_code: normalizeQueryValue(source.item_code),
    type_local: normalizeQueryValue(source.type_local),
    catalogTitle: normalizeQueryValue(source.catalogTitle),
    tab: normalizeQueryValue(source.tab),
    kw: normalizeQueryValue(source.kw)
  }

  return Object.fromEntries(
    Object.entries(payload).filter(([, value]) => hasValue(value))
  )
}

export const buildKeywordAnalysisToken = (payload = {}) => {
  try {
    const normalizedPayload = pickKeywordAnalysisPayload(payload)
    if (!Object.keys(normalizedPayload).length) return ''

    const raw = JSON.stringify({
      v: TOKEN_VERSION,
      ...normalizedPayload
    })
    const base64 = toUtf8Base64(raw)
    if (!base64) return ''

    const encrypted = xorWithSecret(base64)
    return LZString.compressToEncodedURIComponent(encrypted) || ''
  } catch (e) {
    return ''
  }
}

export const parseKeywordAnalysisToken = (token) => {
  try {
    const normalizedToken = normalizeQueryValue(token)
    if (!normalizedToken) return {}

    const decompressed =
      LZString.decompressFromEncodedURIComponent(normalizedToken)
    if (!decompressed) return {}

    const decrypted = xorWithSecret(decompressed)
    const decoded = fromUtf8Base64(decrypted)
    if (!decoded) return {}

    const parsed = JSON.parse(decoded)
    if (!parsed || parsed.v !== TOKEN_VERSION) return {}

    return Object.fromEntries(
      KEYWORD_ANALYSIS_KEYS.map((key) => [key, parsed[key]]).filter(([, value]) =>
        hasValue(value)
      )
    )
  } catch (e) {
    return {}
  }
}

export const buildKeywordAnalysisQuery = (payload = {}) => {
  const token = buildKeywordAnalysisToken(payload)
  if (!token) return {}
  return { [TOKEN_QUERY_KEY]: token }
}

export const resolveKeywordAnalysisQuery = (query = {}) => {
  const token = normalizeQueryValue(query[TOKEN_QUERY_KEY])
  const fromToken = parseKeywordAnalysisToken(token)
  const fallback = pickKeywordAnalysisPayload(query)
  const resolved = {
    ...fallback,
    ...fromToken
  }

  if (hasValue(resolved.unique_item_code)) {
    resolved.unique_item_codes = resolved.unique_item_code
  }
  if (!hasValue(resolved.tab)) {
    resolved.tab = 'track'
  }
  return resolved
}

export const buildKeywordAnalysisQueryWithTab = (query = {}, tab = 'track') => {
  const resolved = resolveKeywordAnalysisQuery(query)
  return buildKeywordAnalysisQuery({
    ...resolved,
    tab
  })
}

export const buildKeywordAnalysisUrl = (basePath, payload = {}) => {
  const query = buildKeywordAnalysisQuery(payload)
  const queryString = new URLSearchParams(query).toString()
  if (!queryString) return basePath
  return `${basePath}?${queryString}`
}

export const KEYWORD_ANALYSIS_TOKEN_QUERY_KEY = TOKEN_QUERY_KEY
