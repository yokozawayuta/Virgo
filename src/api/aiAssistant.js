import { _post } from '@/boot/axios';

const AI_ASSISTANT_ENDPOINT = '/nint-ec-api-relay/nint-ec/assistant/messages'

/**
 * AIアシスタントAPIへメッセージを送信する
 * @param {{ prompt: string, html?: string, conversationId?: string, tab?: string, requestType?: 'summary' | 'chat' }} params
 * @returns {Promise<{ message: string, conversationId: string | null }>}
 */

export const sendAiMessage = async ({ prompt, html, conversationId, tab = 'stat', requestType = 'chat' }) => {
  const requestBody = {
    input: {
      content: prompt,
      role: "user",
      metadata: {
        requestType
      },
    },
    metadata: {
      caller: {
        service: 'nint-ec',
        tab,
        requestType
      }
    },
  }

  if (html) {
    requestBody.referenceContent = html
  }

  if (conversationId) {
    requestBody.conversationId = conversationId
  }

  const response = await _post(
    AI_ASSISTANT_ENDPOINT,
    requestBody,
    {
      headers: {
        'Content-Type': 'application/json',
        'X-Api-Route': 'nint-ai'
      },
      withCredentials: true
    }
  )

  const responseData = response?.data || {}
  const responseHeaders = response?.headers || {}
  const message = responseData?.data || responseData?.message || ''
  const nextConversationId = responseHeaders['x-nint-ai-conversation-id'] || null

  return {
    message,
    conversationId: nextConversationId
  }
}
