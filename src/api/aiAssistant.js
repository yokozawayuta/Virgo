const MOCK_DELAY = 800

const generateSessionId = () =>
  `session-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`

/**
 * AIアシスタントAPIへメッセージを送信する（現在はモック）
 * @param {{ prompt: string, sessionId?: string }} params
 * @returns {Promise<{ message: string, sessionId: string }>}
 */
export const sendAiMessage = async ({ prompt, sessionId }) => {
  await new Promise((resolve) => setTimeout(resolve, MOCK_DELAY))
  return {
    message: 'これはAIアシスタントのモック応答です。実際のAPI連携時に置き換えられます。',
    sessionId: sessionId || generateSessionId()
  }
}
