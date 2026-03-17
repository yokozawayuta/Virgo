import axios from 'axios'

const AI_ASSISTANT_ENDPOINT = '/api/nint-ec-api-relay/nint-ec/assistant/messages'

const generateSessionId = () =>
  `session-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`

/**
 * AIアシスタントAPIへメッセージを送信する
 * @param {{ prompt: string, sessionId?: string, tab?: string, requestType?: 'summary' | 'chat' }} params
 * @returns {Promise<{ message: string, sessionId: string }>}
 */
export const sendAiMessage = async ({ prompt, sessionId, tab = 'stat', requestType = 'chat' }) => {
  const response = await axios.post(
    AI_ASSISTANT_ENDPOINT,
    {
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
    },
    {
      headers: {
        'Content-Type': 'application/json',
        'X-Api-Route': 'nint-ai'
      },
      withCredentials: true
    }
  )

  const responseData = response?.data || {}
  const message = responseData?.data || responseData?.message || ''

  return {
    message,
    sessionId: sessionId || generateSessionId()
  }
}
