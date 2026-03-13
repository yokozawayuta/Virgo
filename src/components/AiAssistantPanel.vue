<template>
  <aside
    v-if="isOpen"
    ref="panelRef"
    class="ai-assistant"
    aria-label="AIアシスタント"
    :style="{ width: widthStyle, height: panelHeightStyle, top: panelTopOffsetStyle }"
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
    <header class="ai-chat-header">
      <div class="ai-chat-title">
        <q-icon name="fas fa-robot" size="14px" aria-hidden="true" />
        <span>AIアシスタント</span>
      </div>
      <div class="ai-header-right">
        <button type="button" class="ai-header-action">
          <q-icon name="fas fa-magic" size="13px" aria-hidden="true" />
          <span class="ai-header-action__label">{{ summarizeActionLabel }}</span>
          <q-tooltip class="ai-tooltip-nowrap">
            このページ上のグラフや表のデータについて、AIで要約を行います。
          </q-tooltip>
        </button>
        <button type="button" class="ai-close-btn" aria-label="閉じる" @click="isOpen = false">
          <q-icon name="fas fa-times" size="14px" aria-hidden="true" />
          <q-tooltip class="ai-tooltip-nowrap">AIアシスタントを閉じる</q-tooltip>
        </button>
      </div>
    </header>

    <div ref="bodyRef" class="ai-messages">
      <div
        v-for="message in messages"
        :key="message.id"
        class="ai-message"
        :class="message.role === 'user' ? 'is-user' : 'is-ai'"
      >
        <div class="ai-message__bubble" :class="{ 'is-typing': message.typing }">
          <template v-if="message.typing">
            <span></span>
            <span></span>
            <span></span>
          </template>
          <template v-else>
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
    <footer class="ai-footer">
      <div class="ai-input">
        <textarea
          ref="inputRef"
          v-model="inputText"
          placeholder="このページのデータについて質問する"
          rows="1"
          @input="resizeInput"
          @keydown.meta.enter.prevent="sendMessage()"
          @keydown.ctrl.enter.prevent="sendMessage()"
        ></textarea>
        <button type="button" class="ai-send" aria-label="送信" @click="sendMessage()">
          <q-icon name="fas fa-paper-plane" size="12px" aria-hidden="true" />
        </button>
      </div>
      <div class="ai-suggestions-wrap">
        <button
          type="button"
          class="ai-suggestions-nav is-left"
          :disabled="!canScrollSuggestionsLeft"
          aria-label="候補を左へ"
          @click="scrollSuggestions(-1)"
        >
          <q-icon name="fas fa-chevron-left" size="10px" aria-hidden="true" />
        </button>
        <div ref="suggestionsRef" class="ai-suggestions" @scroll="updateSuggestionScrollState">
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
        <button
          type="button"
          class="ai-suggestions-nav is-right"
          :disabled="!canScrollSuggestionsRight"
          aria-label="候補を右へ"
          @click="scrollSuggestions(1)"
        >
          <q-icon name="fas fa-chevron-right" size="10px" aria-hidden="true" />
        </button>
      </div>
    </footer>
  </aside>
  <button
    v-else
    type="button"
    class="ai-open-fab"
    aria-label="AIアシスタントを開く"
    @click="isOpen = true"
  >
    <q-icon name="fas fa-robot" size="18px" aria-hidden="true" />
    <q-tooltip class="ai-tooltip-nowrap">AIアシスタント</q-tooltip>
  </button>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'

const PANEL_DEFAULT_WIDTH = 380
const PANEL_MIN_WIDTH = 300
const PANEL_MAX_WIDTH = 560
const PANEL_MAX_RATIO = 0.6
const RESIZE_DISABLE_WIDTH = 1100
const RESIZE_LINE_OFFSET = 6
const RESIZE_LINE_WIDTH = 14
const HEADER_SELECTOR = '.header, q-header, [role="banner"]'
const FOOTER_SELECTOR = '.footer, q-footer, [role="contentinfo"]'
const NOT_FOUND_INDEX = -1
const INSERT_ONLY = 0
const MESSAGE_ID_STEP = 1
const SUGGESTION_SCROLL_RATIO = 0.65
const SUGGESTION_SCROLL_MIN_STEP = 120
const INPUT_MAX_HEIGHT = 90
const SUMMARY_SHORT_LABEL_WIDTH = 360
const OPEN_STATE_STORAGE_KEY = 'ai-assistant-open-state'

const readInitialOpenState = () => {
  if (typeof window === 'undefined') return true
  const storedValue = window.localStorage.getItem(OPEN_STATE_STORAGE_KEY)
  if (storedValue === null) return true
  return storedValue === '1'
}

const isOpen = ref(readInitialOpenState())
const panelRef = ref(null)
const isHover = ref(false)
const width = ref(PANEL_DEFAULT_WIDTH)
const widthStyle = computed(() => `${width.value}px`)
const panelCurrentWidth = ref(PANEL_DEFAULT_WIDTH)
const summarizeActionLabel = computed(() =>
  panelCurrentWidth.value <= SUMMARY_SHORT_LABEL_WIDTH ? 'AI要約' : 'AIでデータを要約する'
)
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
const panelTopOffset = ref(0)
const panelTopOffsetStyle = computed(() => `${panelTopOffset.value}px`)
const bodyRef = ref(null)
const inputRef = ref(null)
const suggestionsRef = ref(null)
const canScrollSuggestionsLeft = ref(false)
const canScrollSuggestionsRight = ref(false)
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
  const headerRect = header ? header.getBoundingClientRect() : null
  const headerHeight = headerRect ? headerRect.height : 0
  const headerVisibleHeight = headerRect
    ? Math.max(0, Math.min(window.innerHeight, headerRect.bottom) - Math.max(0, headerRect.top))
    : 0
  const footerHeight = footer ? footer.getBoundingClientRect().height : 0
  return {
    headerHeight,
    headerVisibleHeight,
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
  panelCurrentWidth.value = Math.round(rect.width)
  const { headerVisibleHeight, footerHeight } = getHeaderFooterHeights()
  panelTopOffset.value = Math.max(0, Math.round(headerVisibleHeight))
  const rawLeft = Math.round(rect.left - RESIZE_LINE_OFFSET)
  const maxLeft = Math.max(0, window.innerWidth - RESIZE_LINE_WIDTH)
  lineLeft.value = Math.min(maxLeft, Math.max(0, rawLeft))
  const maxHeight = Math.max(0, window.innerHeight - panelTopOffset.value)
  lineTop.value = panelTopOffset.value
  lineHeight.value = Math.round(maxHeight)
  if (window.matchMedia(`(max-width: ${RESIZE_DISABLE_WIDTH}px)`).matches) {
    panelHeight.value = null
    return
  }
  const panelBottomOffset = getPanelBottomOffset(panel)
  panelHeight.value = Math.max(
    0,
    Math.round(window.innerHeight - panelTopOffset.value - footerHeight - panelBottomOffset)
  )
}

const startResize = () => {
  if (window.matchMedia(`(max-width: ${RESIZE_DISABLE_WIDTH}px)`).matches) return
  const panel = panelRef.value
  if (!panel || !panel.parentElement) return

  const parent = panel.parentElement
  const parentRect = parent.getBoundingClientRect()
  const ratioLimitedWidth = Math.max(PANEL_MIN_WIDTH, Math.floor(parentRect.width * PANEL_MAX_RATIO))
  const maxWidth = Math.min(PANEL_MAX_WIDTH, ratioLimitedWidth)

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

const updateSuggestionScrollState = () => {
  const suggestions = suggestionsRef.value
  if (!suggestions) {
    canScrollSuggestionsLeft.value = false
    canScrollSuggestionsRight.value = false
    return
  }
  const maxScrollLeft = suggestions.scrollWidth - suggestions.clientWidth
  canScrollSuggestionsLeft.value = suggestions.scrollLeft > 1
  canScrollSuggestionsRight.value = suggestions.scrollLeft < maxScrollLeft - 1
}

const scrollSuggestions = (direction) => {
  const suggestions = suggestionsRef.value
  if (!suggestions) return
  const scrollStep = Math.max(
    SUGGESTION_SCROLL_MIN_STEP,
    Math.round(suggestions.clientWidth * SUGGESTION_SCROLL_RATIO)
  )
  suggestions.scrollBy({
    left: direction * scrollStep,
    behavior: 'smooth'
  })
  window.setTimeout(updateSuggestionScrollState, 220)
}

const resizeInput = () => {
  const input = inputRef.value
  if (!input) return
  input.style.height = 'auto'
  input.style.height = `${Math.min(input.scrollHeight, INPUT_MAX_HEIGHT)}px`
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
  resizeInput()
  scrollToBottom()
}

onMounted(() => {
  updateLineMetrics()
  updateSuggestionScrollState()
  resizeInput()
  window.addEventListener('scroll', updateLineMetrics, { passive: true })
  window.addEventListener('resize', updateSuggestionScrollState)
  window.addEventListener('resize', updateLineMetrics)
  scrollToBottom()
})

onBeforeUnmount(() => {
  if (cleanup) cleanup()
  window.removeEventListener('scroll', updateLineMetrics)
  window.removeEventListener('resize', updateSuggestionScrollState)
  window.removeEventListener('resize', updateLineMetrics)
})

watch(isOpen, (value) => {
  if (typeof window === 'undefined') return
  window.localStorage.setItem(OPEN_STATE_STORAGE_KEY, value ? '1' : '0')
})
</script>

<style scoped lang="scss">
.ai-assistant {
  --ai-panel-bottom-offset: 56px;
  --ai-content-padding-right: 12px;
  --ai-content-padding-left: 20px;
  align-self: flex-start;
  display: flex;
  flex-direction: column;
  gap: 12px;
  max-width: 560px;
  min-width: 300px;
  overflow: hidden;
  position: sticky;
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

.ai-messages {
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  gap: 12px;
  min-height: 0;
  overflow: auto;
  padding: 4px var(--ai-content-padding-right) 0 var(--ai-content-padding-left);
}

.ai-chat-header {
  align-items: center;
  background: #f6f8fc;
  border-bottom: 1px solid #e2e7f0;
  color: #1f2a44;
  display: flex;
  flex-shrink: 0;
  font-size: 13px;
  font-weight: 700;
  justify-content: space-between;
  letter-spacing: 0.02em;
  min-height: 50px;
  padding: 0 var(--ai-content-padding-right) 0 var(--ai-content-padding-left);
}

.ai-chat-title {
  align-items: center;
  display: inline-flex;
  gap: 6px;
  font-size: 14px;
}

.ai-chat-title span {
  white-space: nowrap;
}

.ai-header-right {
  align-items: center;
  display: inline-flex;
  gap: 8px;
}

.ai-header-action {
  align-items: center;
  background: #1f8a63;
  border: 0;
  border-radius: 8px;
  color: #fff;
  cursor: pointer;
  display: inline-flex;
  font-size: 12px;
  font-weight: 600;
  gap: 6px;
  padding: 8px 12px;
  white-space: nowrap;
}

.ai-header-action__label {
  white-space: nowrap;
}

.ai-close-btn {
  align-items: center;
  background: transparent;
  border: 0;
  border-radius: 6px;
  color: #6b7a99;
  cursor: pointer;
  display: inline-flex;
  height: 28px;
  justify-content: center;
  padding: 0;
  width: 28px;
}

.ai-close-btn:hover {
  background: #e2e7f0;
  color: #1f2a44;
}

.ai-open-fab {
  align-items: center;
  align-self: flex-start;
  background: #1f8a63;
  border: 0;
  border-radius: 999px;
  box-shadow: 0 4px 12px rgb(31 138 99 / 30%);
  color: #fff;
  cursor: pointer;
  display: inline-flex;
  height: 44px;
  justify-content: center;
  position: sticky;
  top: 80px;
  width: 44px;
}

.ai-open-fab:hover {
  box-shadow: 0 6px 16px rgb(31 138 99 / 40%);
  filter: brightness(1.08);
}

.ai-footer {
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
  gap: 8px;
  padding: 0 var(--ai-content-padding-right) 12px var(--ai-content-padding-left);
}

.ai-message {
  display: flex;
  gap: 10px;
  max-width: 100%;
}

.ai-message.is-user {
  justify-content: flex-end;
}

.ai-message.is-ai {
  gap: 0;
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

.ai-message.is-ai .ai-message__bubble {
  background: transparent;
  border: 0;
  box-shadow: none;
  max-width: 100%;
  padding: 0;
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

.ai-suggestions-wrap {
  position: relative;
}

.ai-suggestions {
  display: flex;
  flex-wrap: nowrap;
  gap: 6px;
  overflow-x: auto;
  overflow-y: hidden;
  padding: 2px 30px;
  scroll-behavior: smooth;
  scrollbar-width: none;
}

.ai-suggestions::-webkit-scrollbar {
  display: none;
}

.ai-suggestions-nav {
  align-items: center;
  background: #fff;
  border: 1px solid #dbe3f1;
  border-radius: 999px;
  box-shadow: 0 4px 10px rgb(28 40 64 / 12%);
  color: #2b3b5c;
  cursor: pointer;
  display: inline-flex;
  height: 24px;
  justify-content: center;
  padding: 0;
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  width: 24px;
  z-index: 1;
}

.ai-suggestions-nav.is-left {
  left: 0;
}

.ai-suggestions-nav.is-right {
  right: 0;
}

.ai-suggestions-nav:disabled {
  cursor: default;
  opacity: 0.35;
}

.ai-chip {
  background: #fff;
  border: 1px solid #dbe3f1;
  border-radius: 999px;
  color: #2b3b5c;
  cursor: pointer;
  flex: 0 0 auto;
  font-size: 13px;
  padding: 8px 12px;
  white-space: nowrap;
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

.ai-input textarea {
  border: 0;
  color: #2b3b5c;
  flex: 1;
  font-size: 12px;
  line-height: 1.5;
  max-height: calc(1.5em * 5);
  min-height: 1.5em;
  outline: none;
  overflow-y: auto;
  resize: none;
}

.ai-send {
  align-items: center;
  background: #2f7cff;
  border: 0;
  border-radius: 8px;
  color: #fff;
  cursor: pointer;
  display: inline-flex;
  height: 30px;
  justify-content: center;
  padding: 0;
  width: 30px;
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

<style lang="scss">
.ai-tooltip-nowrap {
  line-break: strict;
  white-space: nowrap;
  word-break: keep-all;
}
</style>
