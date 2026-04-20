import { _get, _post } from '@/boot/axios'
import store from '@/store'

const AI_ASSISTANT_MESSAGES_ENDPOINT = '/nint-ec-api-relay/nint-ec/assistant/messages'
const AI_ASSISTANT_THREADS_ENDPOINT = '/nint-ec-api-relay/nint-ec/assistant/threads'
const AI_ASSISTANT_REQUEST_CONFIG = {
  headers: {
    'Content-Type': 'application/json',
    'X-Api-Route': 'nint-ai',
    'x-nint-ec-ecapi': 'v2',
  },
  withCredentials: true
}
const AI_ASSISTANT_STREAMING_REQUEST_CONFIG = {
  headers: {
    ...AI_ASSISTANT_REQUEST_CONFIG.headers,
    'x-nint-ec-ecapi-streaming': 'true',
  },
  withCredentials: true,
  timeout: 180000 // 180秒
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

  let fullMessage = ''
  let lastIndex = 0
  let streamBuffer = ''
  let isCompleted = false

  const applyCompletedMessage = (responseText) => {
    if (typeof responseText !== 'string') {
      return
    }

    if (responseText === fullMessage) {
      return
    }

    // completedイベントのresponse_textを最終全文として確定する
    const remainingText = responseText.slice(fullMessage.length)
    fullMessage = responseText

    if (remainingText) {
      onMessage?.(remainingText)
    }
  }

  const handleJsonlLine = (line) => {
    if (isCompleted) {
      return
    }

    const normalizedLine = String(line || '').trim()

    if (!normalizedLine) {
      return
    }

    const rawJson = normalizedLine.startsWith('data:')
      ? normalizedLine.slice(5).trim()
      : normalizedLine

    if (!rawJson) {
      return
    }

    let parsed

    try {
      parsed = JSON.parse(rawJson)
    } catch (error) {
      return
    }

    if (parsed?.type === 'response.output_text.delta' && typeof parsed?.delta === 'string') {
      fullMessage += parsed.delta
      onMessage?.(parsed.delta)
      return
    }

    if (parsed?.type === 'response.completed') {
      isCompleted = true
      applyCompletedMessage(parsed?.response_text)
    }
  }

  const consumeJsonlText = (textChunk) => {
    if (!textChunk) {
      return
    }

    streamBuffer += textChunk

    const lines = streamBuffer.split('\n')
    streamBuffer = lines.pop() || ''

    lines.forEach((line) => {
      handleJsonlLine(line)
    })
  }

  const response = await _post(
    AI_ASSISTANT_MESSAGES_ENDPOINT,
    requestBody,
    {
      ...AI_ASSISTANT_STREAMING_REQUEST_CONFIG,
      isStreaming: true,
      responseType: 'text',
      onDownloadProgress: (progressEvent) => {
        const responseText = progressEvent.target?.responseText || progressEvent.currentTarget?.responseText || ''
        const newText = responseText.substring(lastIndex)
        lastIndex = responseText.length

        consumeJsonlText(newText)
      }
    }
  )

  // 改行なしで末尾に残ったJSONL行を最終処理する
  if (streamBuffer.trim()) {
    handleJsonlLine(streamBuffer)
    streamBuffer = ''
  }

  const responseHeaders = response?.headers || {}
  const nextConversationId = responseHeaders['x-nint-ai-conversation-id'] || null

  return {
    message: fullMessage,
    conversationId: nextConversationId
  }
}
