import axios from 'axios'

const AI_ASSISTANT_ENDPOINT = '/api/nint-ec-api-relay/nint-ec/assistant/messages'

/**
 * AIアシスタントAPIへメッセージを送信する
 * @param {{ prompt: string, conversationId?: string, tab?: string, requestType?: 'summary' | 'chat' }} params
 * @returns {Promise<{ message: string, conversationId: string | null }>}
 */
export const sendAiMessage = async ({ prompt, conversationId, tab = 'stat', requestType = 'chat' }) => {
  const requestBody = {
    input: {
      prompt
    },
    metadata: {
      caller: {
        service: 'nint-ec',
        tab,
        requestType
      }
    }
  }

  if (conversationId) {
    requestBody.conversationId = conversationId
  }

  const response = await axios.post(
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

  console.log("nextConversationId", nextConversationId)

  return {
    message,
    conversationId: nextConversationId
  }
}
