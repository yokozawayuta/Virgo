import { _get, superLongPublicKeyEncrypt } from '@/boot/axios'
import store from '@/store'

const AI_ASSISTANT_MESSAGES_ENDPOINT = '/nint-ec-api-relay/nint-ec/assistant/messages'
const AI_ASSISTANT_THREADS_ENDPOINT = '/nint-ec-api-relay/nint-ec/assistant/threads'
const AI_ASSISTANT_REQUEST_CONFIG = {
  headers: {
    'Content-Type': 'application/json',
    'X-Api-Route': 'nint-ai',
    'x-nint-ec-ecapi': 'v2',
    'x-api-streaming': 'true',
  },
  withCredentials: true
}

const AI_ASSISTANT_SYSTEM_PROMPT_BY_LANG = {
  ja: '必ず日本語で回答してください。',
  'en-us': 'You must answer in English.',
  'zh-cn': '请务必使用简体中文回答。'
}

const getAiAssistantSystemPrompt = () => {
  const rawLanguage = store?.state?.lang?.language
  const normalizedLanguage = String(rawLanguage || 'ja').toLowerCase()
  return (
    AI_ASSISTANT_SYSTEM_PROMPT_BY_LANG[normalizedLanguage] ||
    AI_ASSISTANT_SYSTEM_PROMPT_BY_LANG.ja
  )
}

const unwrapAssistantReadPayload = (response) => {
  const responseData = response?.data || {}
  const nestedData = responseData?.data

  if (nestedData && typeof nestedData === 'object' && !Array.isArray(nestedData)) {
    return nestedData
  }

  return responseData
}

export const getAiAssistantThreads = async ({ limit, nextToken } = {}) => {
  const params = {}

  if (Number.isFinite(limit)) {
    params.limit = limit
  }

  if (nextToken) {
    params.nextToken = nextToken
  }

  const response = await _get(
    AI_ASSISTANT_THREADS_ENDPOINT,
    params,
    AI_ASSISTANT_REQUEST_CONFIG
  )

  const responseData = unwrapAssistantReadPayload(response)

  return {
    threads: Array.isArray(responseData?.threads) ? responseData.threads : [],
    nextToken: responseData?.nextToken || undefined
  }
}

export const getAiAssistantMessages = async ({ threadId }) => {
  const response = await _get(
    `${AI_ASSISTANT_MESSAGES_ENDPOINT}/${encodeURIComponent(threadId)}`,
    {},
    AI_ASSISTANT_REQUEST_CONFIG
  )

  const responseData = unwrapAssistantReadPayload(response)

  return {
    messages: Array.isArray(responseData?.messages) ? responseData.messages : []
  }
}

/**
 * AIアシスタントAPIへメッセージを送信する
 * @param {{ prompt: string, html?: string, conversationId?: string, tab?: string, requestType?: 'summary' | 'chat', onMessage?: (chunk: string) => void }} params
 * @returns {Promise<{ message: string, conversationId: string | null }>}
 */
export const sendAiMessage = async ({ prompt, html, conversationId, tab = 'stat', requestType = 'chat', onMessage }) => {
  const systemPrompt = getAiAssistantSystemPrompt()
  const requestBody = {
    input: [{
      content: prompt,
      role: 'user',
      metadata: {
        requestType
      }
    },
    {
      content: systemPrompt,
      role: 'system',
    }
  ],
    metadata: {
      caller: {
        service: 'nint-ec',
        tab,
        requestType
      }
    }
  }

  if (html) {
    requestBody.referenceContent = html
  }

  if (conversationId) {
    requestBody.conversationId = conversationId
  }

  const lang = store.state.lang.language || 'ja'
  const urlParams = new URLSearchParams(window.location.search)
  const currentMarket =
    urlParams.get('Cpage') || store.state.example.currentMarket || 'rakuten'
  const calculation = store.state.example.calculation[currentMarket] || ''

  const response = await fetch(AI_ASSISTANT_MESSAGES_ENDPOINT, {
    method: 'POST',
    credentials: 'include',
    headers: {
      ...AI_ASSISTANT_REQUEST_CONFIG.headers,
      Lang: lang,
      Calculation: calculation,
    },
    body: JSON.stringify({ data: superLongPublicKeyEncrypt(requestBody) }),
  })

  const nextConversationId = response.headers.get('x-nint-ai-conversation-id') || null

  let fullMessage = ''
  const reader = response.body.getReader()
  const decoder = new TextDecoder()

  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    const chunk = decoder.decode(value, { stream: true })
    fullMessage += chunk
    onMessage?.(chunk)
  }

  return {
    message: fullMessage,
    conversationId: nextConversationId
  }
}
