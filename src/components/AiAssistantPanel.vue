<template>
  <aside
    ref="panelRef"
    class="ai-assistant"
    aria-label="AIアシスタント"
    :style="{ width: widthStyle, height: panelHeightStyle }"
    :class="{ 'is-hover': isHover }"
  >
    <div
      class="ai-resize-handle"
      role="separator"
      aria-orientation="vertical"
      @pointerdown="startResize"
      @pointerenter="isHover = true"
      @pointerleave="isHover = false"
    ></div>
    <div
      class="ai-resize-line"
      :style="{ left: lineLeftStyle, top: lineTopStyle, height: lineHeightStyle }"
      @pointerdown="startResize"
      @pointerenter="isHover = true"
      @pointerleave="isHover = false"
    ></div>
    <div class="ai-assistant__header">
      <div class="ai-assistant__title">
        <span class="ai-dot"></span>
        <span>チャット</span>
      </div>
    </div>
    <div ref="bodyRef" class="ai-body">
      <div class="ai-chat">
        <div
          v-for="message in messages"
          :key="message.id"
          class="ai-message"
          :class="message.role === 'user' ? 'is-user' : 'is-ai'"
        >
          <div v-if="message.role === 'ai'" class="ai-message__avatar">AI</div>
          <div class="ai-message__bubble" :class="{ 'is-typing': message.typing }">
            <template v-if="message.typing">
              <span></span>
              <span></span>
              <span></span>
            </template>
            <template v-else>
              <div class="ai-message__meta">
                {{ message.role === 'user' ? 'あなた' : 'AIアシスタント' }}
              </div>
              <p v-for="(line, index) in message.text" :key="index">{{ line }}</p>
              <div v-if="message.card" class="ai-message__card">
                <div class="ai-message__title">{{ message.card.title }}</div>
                <ul class="ai-bullets">
                  <li v-for="(bullet, index) in message.card.bullets" :key="index">
                    {{ bullet }}
                  </li>
                </ul>
              </div>
              <div v-if="message.grid" class="ai-message__grid">
                <template v-for="(row, index) in message.grid" :key="index">
                  <div>{{ row[0] }}</div>
                  <div>{{ row[1] }}</div>
                </template>
              </div>
            </template>
          </div>
        </div>
      </div>
    </div>
    <div class="ai-suggestions">
      <button type="button" class="ai-chip" @click="sendMessage('価格帯別売上構成を詳しく')">
        価格帯別売上構成を詳しく
      </button>
      <button type="button" class="ai-chip" @click="sendMessage('ヒートマップで可視化して')">
        ヒートマップで可視化して
      </button>
      <button type="button" class="ai-chip" @click="sendMessage('低価格帯減少の原因分析')">
        低価格帯減少の原因分析
      </button>
    </div>
    <div class="ai-input">
      <input
        v-model="inputText"
        type="text"
        placeholder="AIアシスタントへメッセージを送る"
        @keydown.enter.prevent="sendMessage()"
      />
      <button type="button" class="ai-send" @click="sendMessage()">送信</button>
    </div>
  </aside>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'

const PANEL_DEFAULT_WIDTH = 380
const PANEL_MIN_WIDTH = 300
const PANEL_MAX_RATIO = 0.6
const RESIZE_DISABLE_WIDTH = 1100
const RESIZE_LINE_OFFSET = 6
const RESIZE_LINE_WIDTH = 14
const HEADER_SELECTOR = '.header, q-header, [role="banner"]'
const FOOTER_SELECTOR = '.footer, q-footer, [role="contentinfo"]'
const NOT_FOUND_INDEX = -1
const INSERT_ONLY = 0
const MESSAGE_ID_STEP = 1

const panelRef = ref(null)
const isHover = ref(false)
const width = ref(PANEL_DEFAULT_WIDTH)
const widthStyle = computed(() => `${width.value}px`)
const lineLeft = ref(0)
const lineLeftStyle = computed(() => `${lineLeft.value}px`)
const lineTop = ref(0)
const lineTopStyle = computed(() => `${lineTop.value}px`)
const lineHeight = ref(0)
const lineHeightStyle = computed(() => `${lineHeight.value}px`)
const panelHeight = ref(null)
const panelHeightStyle = computed(() =>
  panelHeight.value ? `${panelHeight.value}px` : null
)
const bodyRef = ref(null)
const inputText = ref('')
const messages = ref([
  {
    id: 1,
    role: 'ai',
    text: ['おはようございます。最新の売上グラフを読み取りました。'],
    card: {
      title: '主な変化点',
      bullets: [
        '平均価格が前年同月比で約9.3%上昇。',
        '中〜高価格帯の比率が拡大。',
        '低価格帯は構成比が縮小。'
      ]
    }
  },
  {
    id: 2,
    role: 'user',
    text: ['価格帯別の分布変化を詳しく教えて。']
  },
  {
    id: 3,
    role: 'ai',
    text: [
      '6,001円以上のレンジで伸びが顕著です。特に9,001〜12,000円帯が最大の伸びでした。'
    ],
    grid: [
      ['〜3,000円', '22% → 18%'],
      ['3,001〜6,000円', '28% → 25%'],
      ['6,001〜9,000円', '20% → 22%'],
      ['9,001〜12,000円', '15% → 18%'],
      ['12,001円〜', '15% → 17%']
    ]
  },
  {
    id: 4,
    role: 'user',
    text: ['次に取るべき施策は？']
  },
  {
    id: 5,
    role: 'ai',
    text: ['高価格帯の訴求を強化しつつ、低価格帯では差別化キャンペーンが有効です。']
  },
  {
    id: 6,
    role: 'ai',
    text: [],
    typing: true
  }
])
const messageId = ref(messages.value[messages.value.length - 1]?.id ?? 0)

let cleanup = null

const getHeaderFooterHeights = () => {
  const header = document.querySelector(HEADER_SELECTOR)
  const footer = document.querySelector(FOOTER_SELECTOR)
  const headerHeight = header ? header.getBoundingClientRect().height : 0
  const footerHeight = footer ? footer.getBoundingClientRect().height : 0
  return {
    headerHeight,
    footerHeight
  }
}

const getPanelBottomOffset = (panel) => {
  const rawOffset = getComputedStyle(panel).getPropertyValue('--ai-panel-bottom-offset')
  const parsedOffset = Number.parseFloat(rawOffset)
  return Number.isFinite(parsedOffset) ? parsedOffset : 0
}

const updateLineMetrics = () => {
  const panel = panelRef.value
  if (!panel) return
  const rect = panel.getBoundingClientRect()
  const { headerHeight, footerHeight } = getHeaderFooterHeights()
  const rawLeft = Math.round(rect.left - RESIZE_LINE_OFFSET)
  const maxLeft = Math.max(0, window.innerWidth - RESIZE_LINE_WIDTH)
  lineLeft.value = Math.min(maxLeft, Math.max(0, rawLeft))
  const maxHeight = Math.max(0, window.innerHeight - headerHeight)
  lineTop.value = Math.max(0, Math.round(headerHeight))
  lineHeight.value = Math.round(maxHeight)
  if (window.matchMedia(`(max-width: ${RESIZE_DISABLE_WIDTH}px)`).matches) {
    panelHeight.value = null
    return
  }
  const panelTop = Math.max(0, Math.round(rect.top))
  const panelBottomOffset = getPanelBottomOffset(panel)
  panelHeight.value = Math.max(
    0,
    Math.round(window.innerHeight - panelTop - footerHeight - panelBottomOffset)
  )
}

const startResize = () => {
  if (window.matchMedia(`(max-width: ${RESIZE_DISABLE_WIDTH}px)`).matches) return
  const panel = panelRef.value
  if (!panel || !panel.parentElement) return

  const parent = panel.parentElement
  const parentRect = parent.getBoundingClientRect()
  const maxWidth = Math.max(PANEL_MIN_WIDTH, Math.floor(parentRect.width * PANEL_MAX_RATIO))

  const onMove = (moveEvent) => {
    const nextWidth = Math.round(parentRect.right - moveEvent.clientX)
    width.value = Math.min(maxWidth, Math.max(PANEL_MIN_WIDTH, nextWidth))
    updateLineMetrics()
  }

  const onUp = () => {
    document.body.style.userSelect = ''
    window.removeEventListener('pointermove', onMove)
    window.removeEventListener('pointerup', onUp)
    cleanup = null
  }

  document.body.style.userSelect = 'none'
  window.addEventListener('pointermove', onMove)
  window.addEventListener('pointerup', onUp)
  cleanup = onUp
  updateLineMetrics()
}

const scrollToBottom = async () => {
  await nextTick()
  const body = bodyRef.value
  if (!body) return
  body.scrollTop = body.scrollHeight
}

const addMessage = (message) => {
  const typingIndex = messages.value.findIndex((item) => item.typing)
  if (typingIndex === NOT_FOUND_INDEX) {
    messages.value.push(message)
  } else {
    messages.value.splice(typingIndex, INSERT_ONLY, message)
  }
}

const sendMessage = (text) => {
  const content = (text ?? inputText.value).trim()
  if (!content) return
  messageId.value += MESSAGE_ID_STEP
  addMessage({
    id: messageId.value,
    role: 'user',
    text: [content]
  })
  inputText.value = ''
  scrollToBottom()
}

onMounted(() => {
  updateLineMetrics()
  window.addEventListener('resize', updateLineMetrics)
  scrollToBottom()
})

onBeforeUnmount(() => {
  if (cleanup) cleanup()
  window.removeEventListener('resize', updateLineMetrics)
})
</script>

<style scoped lang="scss">
.ai-assistant {
  --ai-panel-bottom-offset: 56px;
  align-self: flex-start;
  background: #f6f8fc;
  border: 1px solid #e2e7f0;
  border-radius: 12px;
  box-shadow: 0 6px 18px rgb(18 38 63 / 10%);
  display: flex;
  flex-direction: column;
  gap: 12px;
  max-width: 60%;
  min-width: 300px;
  overflow: hidden;
  padding: 12px 12px 12px 20px;
  position: sticky;
  top: 90px;
}

.ai-resize-handle {
  align-items: center;
  cursor: col-resize;
  display: flex;
  height: 100%;
  left: 0;
  position: absolute;
  top: 0;
  touch-action: none;
  width: 12px;
  z-index: 2;
}

.ai-resize-line {
  cursor: col-resize;
  height: 100vh;
  left: 0;
  position: fixed;
  top: 0;
  width: 8px;
  z-index: 3;
}

.ai-resize-line::after {
  background: #94a0b3;
  border-radius: 3px;
  content: '';
  display: block;
  height: 100%;
  width: 5px;
}

.ai-assistant.is-hover .ai-resize-line {
  background: transparent;
}

.ai-assistant.is-hover .ai-resize-line::after {
  background: #2f7cff;
}

.ai-assistant__header {
  align-items: center;
  display: flex;
  justify-content: space-between;
  padding: 2px 4px;
}

.ai-assistant__title {
  align-items: center;
  color: #1f2a44;
  display: flex;
  font-size: 14px;
  font-weight: 700;
  gap: 8px;
}

.ai-dot {
  background: linear-gradient(135deg, #6ad7ff 0%, #5b6bff 100%);
  border-radius: 50%;
  box-shadow: 0 0 0 3px rgb(90 125 255 / 15%);
  display: inline-block;
  height: 10px;
  width: 10px;
}

.ai-body {
  background: linear-gradient(180deg, #f6f8fc 0%, #eef2f9 100%);
  border: 1px solid #e6ebf5;
  border-radius: 12px;
  flex: 1 1 auto;
  min-height: 0;
  overflow: auto;
  padding: 14px 12px;
}

.ai-chat {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.ai-message {
  display: flex;
  gap: 10px;
  max-width: 100%;
}

.ai-message.is-user {
  justify-content: flex-end;
}

.ai-message__avatar {
  align-items: center;
  background: linear-gradient(135deg, #2f7cff 0%, #6a4dff 100%);
  border-radius: 10px;
  color: #fff;
  display: flex;
  font-size: 12px;
  font-weight: 700;
  height: 30px;
  justify-content: center;
  width: 30px;
}

.ai-message__bubble {
  background: #fff;
  border: 1px solid #e2e7f0;
  border-radius: 14px;
  box-shadow: 0 6px 14px rgb(28 40 64 / 8%);
  color: #1f2a44;
  max-width: 78%;
  padding: 10px 12px;
}

.ai-message.is-user .ai-message__bubble {
  background: #2f7cff;
  border-color: #2f7cff;
  color: #fff;
  max-width: 70%;
}

.ai-message__meta {
  color: #6c7a94;
  font-size: 10px;
  font-weight: 600;
  margin-bottom: 6px;
}

.ai-message.is-user .ai-message__meta {
  color: rgb(255 255 255 / 75%);
}

.ai-message__bubble p {
  font-size: 12px;
  line-height: 1.6;
  margin: 0 0 6px;
}

.ai-message__bubble p:last-child {
  margin-bottom: 0;
}

.ai-message__card {
  background: #f4f7fe;
  border: 1px solid #e1e8f8;
  border-radius: 10px;
  margin-top: 8px;
  padding: 8px 10px;
}

.ai-message__title {
  color: #1f2a44;
  font-size: 12px;
  font-weight: 700;
  margin-bottom: 6px;
}

.ai-bullets {
  color: #2f3a52;
  font-size: 12px;
  line-height: 1.6;
  margin: 0;
  padding-left: 18px;
}

.ai-message__grid {
  background: #f9fafc;
  border: 1px solid #e2e7f0;
  border-radius: 10px;
  color: #3a455c;
  display: grid;
  font-size: 11px;
  gap: 6px 10px;
  grid-template-columns: 1.4fr 1fr;
  margin-top: 8px;
  padding: 8px 10px;
}

.ai-message__bubble.is-typing {
  align-items: center;
  display: inline-flex;
  gap: 6px;
  padding: 10px 14px;
}

.ai-message__bubble.is-typing span {
  animation: pulse 1.2s infinite ease-in-out;
  background: #9aa6bd;
  border-radius: 50%;
  display: inline-block;
  height: 6px;
  width: 6px;
}

.ai-message__bubble.is-typing span:nth-child(2) {
  animation-delay: 0.2s;
}

.ai-message__bubble.is-typing span:nth-child(3) {
  animation-delay: 0.4s;
}

.ai-suggestions {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.ai-chip {
  background: #fff;
  border: 1px solid #dbe3f1;
  border-radius: 999px;
  color: #2b3b5c;
  cursor: pointer;
  font-size: 12px;
  padding: 6px 10px;
}

.ai-input {
  align-items: center;
  background: #fff;
  border: 1px solid #dbe3f1;
  border-radius: 10px;
  display: flex;
  gap: 8px;
  padding: 8px;
}

.ai-input input {
  border: 0;
  color: #2b3b5c;
  flex: 1;
  font-size: 12px;
  outline: none;
}

.ai-send {
  background: #2f7cff;
  border: 0;
  border-radius: 8px;
  color: #fff;
  cursor: pointer;
  font-size: 12px;
  font-weight: 600;
  padding: 6px 10px;
}

@keyframes pulse {
  0%,
  100% {
    opacity: 0.3;
    transform: translateY(0);
  }
  50% {
    opacity: 1;
    transform: translateY(-2px);
  }
}

@media (width <= 1100px) {
  .ai-assistant {
    max-width: 100%;
    min-width: 0;
    position: static;
    width: 100% !important;
    height: auto !important;
  }

  .ai-resize-handle {
    display: none;
  }

  .ai-resize-line {
    display: none;
  }
}
</style>
