<template>
  <aside
    v-if="isOpen"
    ref="panelRef"
    class="ai-assistant"
    :aria-label="$t('$aiAssistantAriaLabel')"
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
        <span>{{ $t('$aiAssistantTitle') }}</span>
      </div>
      <div class="ai-header-right">
        <button type="button" class="ai-header-action" :disabled="isInteractionLocked" @click="summarizePageData">
          <q-icon name="fas fa-magic" size="13px" aria-hidden="true" />
          <span class="ai-header-action__label">{{ $t('$aiAssistantSummarizeAction') }}</span>
          <q-tooltip class="ai-tooltip-nowrap">
            {{ $t('$aiAssistantSummarizeTooltip') }}
          </q-tooltip>
        </button>
        <button
          type="button"
          class="ai-header-action ai-header-action--secondary ai-header-action--icon"
          :disabled="isHistoryButtonDisabled"
          :aria-label="historyButtonLabel"
          @click="toggleHistoryView"
        >
          <q-icon name="fas fa-history" size="12px" aria-hidden="true" />
          <q-tooltip class="ai-tooltip-nowrap">{{ historyButtonLabel }}</q-tooltip>
        </button>
        <button type="button" class="ai-header-action ai-header-action--secondary ai-header-action--icon" :disabled="isInteractionLocked" :aria-label="$t('$aiAssistantNewChat')" @click="startNewChat">
          <q-icon name="far fa-edit" size="12px" aria-hidden="true" />
          <q-tooltip class="ai-tooltip-nowrap">{{ $t('$aiAssistantNewChat') }}</q-tooltip>
        </button>
        <button type="button" class="ai-close-btn" :aria-label="$t('$aiAssistantClose')" @click="isOpen = false">
          <q-icon name="fas fa-times" size="14px" aria-hidden="true" />
          <q-tooltip class="ai-tooltip-nowrap">{{ $t('$aiAssistantCloseTooltip') }}</q-tooltip>
        </button>
      </div>
    </header>

    <div
      ref="bodyRef"
      class="ai-messages"
      :class="{ 'is-history': isHistoryView }"
    >
      <template v-if="isHistoryView">
        <div v-if="isThreadsLoading" class="ai-history__status">
          {{ $t('$aiAssistantHistoryLoading') }}
        </div>
        <div v-else-if="threadsError" class="ai-history__state">
          <div class="ai-history__empty">
            {{ $t('$aiAssistantHistoryLoadFailed') }}
          </div>
          <button type="button" class="ai-history__action" @click="retryLoadThreads">
            {{ $t('$aiAssistantHistoryRetry') }}
          </button>
        </div>
        <div v-else-if="threads.length === 0" class="ai-history__empty">
          {{ $t('$aiAssistantHistoryEmpty') }}
        </div>
        <template v-else>
          <div class="ai-history__label">{{ $t('$aiAssistantHistoryLabel') }}</div>
          <div v-if="selectedThreadIdForRetry" class="ai-history__status ai-history__status--error">
            <span>{{ $t('$aiAssistantHistoryLoadFailed') }}</span>
            <button type="button" class="ai-history__status-action" @click="retryOpenThread">
              {{ $t('$aiAssistantHistoryRetry') }}
            </button>
          </div>
          <button
            v-for="thread in threads"
            :key="thread.id"
            type="button"
            class="ai-history__item"
            :disabled="isInteractionLocked"
            @click="openThread(thread)"
          >
            <div class="ai-history__item-title">{{ getThreadTitle(thread) }}</div>
            <div class="ai-history__item-date">{{ formatSessionDate(thread.updatedAt || thread.createdAt) }}</div>
          </button>
          <div v-if="isLoadingMoreThreads" class="ai-history__status">
            {{ $t('$aiAssistantHistoryLoading') }}
          </div>
          <button
            v-else-if="threadsNextToken"
            type="button"
            class="ai-history__action ai-history__action--more"
            :disabled="isInteractionLocked"
            @click="loadMoreThreads"
          >
            {{ $t('$aiAssistantHistoryLoadMore') }}
          </button>
        </template>
        <div class="ai-history__footer">
          <button
            type="button"
            class="ai-history__new-chat"
            :disabled="isInteractionLocked"
            @click="startNewChat"
          >
            <q-icon name="far fa-edit" size="12px" aria-hidden="true" />
            <span>{{ $t('$aiAssistantNewChat') }}</span>
          </button>
        </div>
      </template>
      <template v-else>
        <div v-if="isThreadMessagesLoading" class="ai-history__status">
          {{ $t('$aiAssistantHistoryLoading') }}
        </div>
        <template v-else>
          <div
            v-for="message in messages"
            :key="message.id"
            class="ai-message"
            :class="{
              'is-user': message.role === 'user',
              'is-ai': message.role === 'ai',
              'is-summary-user':
                message.role === 'user' && message.userMessageType === 'summary'
            }"
          >
            <div
              v-if="message.role === 'user' && message.userMessageType === 'summary'"
              class="ai-summary-separator"
            >
              <span class="ai-summary-separator__label">{{ message.text?.[0] }}</span>
            </div>
            <div v-else class="ai-message__bubble" :class="{ 'is-typing': message.typing }">
              <template v-if="message.typing">
                <div class="ai-typing__dots">
                  <span></span>
                  <span></span>
                  <span></span>
                </div>
                <p class="ai-typing__hint">{{ $t('$aiAssistantTypingHint') }}</p>
              </template>
              <template v-else>
                <div
                  v-if="message.role === 'user' && message.displayContextText"
                  class="ai-message__context-note"
                >
                  {{ message.displayContextText }}
                </div>
                <div
                  v-if="message.role === 'ai'"
                  class="ai-message__markdown"
                  v-html="renderMessageMarkdown(message)"
                ></div>
                <template v-else>
                  <p v-for="(line, index) in message.text" :key="index">{{ line }}</p>
                </template>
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
        </template>
      </template>
    </div>
    <footer v-if="isChatView" class="ai-footer">
      <div
        v-if="displayContextText && !isContextChipDismissed"
        class="ai-context-chip"
      >
        <button
          type="button"
          class="ai-context-chip__remove"
          :disabled="isInteractionLocked"
          :aria-label="$t('$aiAssistantDetachContext')"
          @click="dismissContextChip"
        >
          <q-icon name="fas fa-times" size="10px" aria-hidden="true" />
        </button>
        <span class="ai-context-chip__text">{{ displayContextText }}</span>
        <q-tooltip class="ai-tooltip-nowrap">
          {{ $t('$aiAssistantAttachContextTooltip') }}
        </q-tooltip>
      </div>
      <div class="ai-input">
        <textarea
          ref="inputRef"
          v-model="inputText"
          :disabled="isInteractionLocked"
          :placeholder="inputPlaceholder"
          rows="1"
          @input="resizeInput"
          @keydown.meta.enter.prevent="sendMessage()"
          @keydown.ctrl.enter.prevent="sendMessage()"
        ></textarea>
        <button type="button" class="ai-send" :disabled="isInteractionLocked" :aria-label="$t('$aiAssistantSend')" @click="sendMessage()">
          <q-icon name="fas fa-paper-plane" size="12px" aria-hidden="true" />
        </button>
      </div>
      <div v-if="shouldAttachDisplayData" class="ai-suggestions-wrap">
        <button
          type="button"
          class="ai-suggestions-nav is-left"
          :disabled="isInteractionLocked || !canScrollSuggestionsLeft"
          :aria-label="$t('$aiAssistantSuggestionsScrollLeft')"
          @click="scrollSuggestions(-1)"
        >
          <q-icon name="fas fa-chevron-left" size="10px" aria-hidden="true" />
        </button>
        <div ref="suggestionsRef" class="ai-suggestions" @scroll="updateSuggestionScrollState">
          <button type="button" class="ai-chip" :disabled="isInteractionLocked" @click="sendMessage($t('$aiAssistantSuggestion1'))">
            {{ $t('$aiAssistantSuggestion1') }}
          </button>
          <button type="button" class="ai-chip" :disabled="isInteractionLocked" @click="sendMessage($t('$aiAssistantSuggestion2'))">
            {{ $t('$aiAssistantSuggestion2') }}
          </button>
          <button type="button" class="ai-chip" :disabled="isInteractionLocked" @click="sendMessage($t('$aiAssistantSuggestion3'))">
            {{ $t('$aiAssistantSuggestion3') }}
          </button>
          <button type="button" class="ai-chip" :disabled="isInteractionLocked" @click="sendMessage($t('$aiAssistantSuggestion4'))">
            {{ $t('$aiAssistantSuggestion4') }}
          </button>
          <button type="button" class="ai-chip" :disabled="isInteractionLocked" @click="sendMessage($t('$aiAssistantSuggestion5'))">
            {{ $t('$aiAssistantSuggestion5') }}
          </button>
        </div>
        <button
          type="button"
          class="ai-suggestions-nav is-right"
          :disabled="isInteractionLocked || !canScrollSuggestionsRight"
          :aria-label="$t('$aiAssistantSuggestionsScrollRight')"
          @click="scrollSuggestions(1)"
        >
          <q-icon name="fas fa-chevron-right" size="10px" aria-hidden="true" />
        </button>
      </div>
    </footer>
  </aside>
  <template v-else>
    <Teleport v-if="shouldUseFabTeleport" to=".pdf-export-container">
      <button
        type="button"
        class="ai-open-fab ai-open-fab--inline"
        :aria-label="$t('$aiAssistantOpen')"
        @click="isOpen = true"
      >
        <q-icon name="fas fa-robot" size="18px" aria-hidden="true" />
        <q-tooltip class="ai-tooltip-nowrap">{{ $t('$aiAssistantTitle') }}</q-tooltip>
      </button>
    </Teleport>
    <button
      v-else
      type="button"
      class="ai-open-fab"
      :aria-label="$t('$aiAssistantOpen')"
      @click="isOpen = true"
    >
      <q-icon name="fas fa-robot" size="18px" aria-hidden="true" />
      <q-tooltip class="ai-tooltip-nowrap">{{ $t('$aiAssistantTitle') }}</q-tooltip>
    </button>
  </template>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'

import DOMPurify from 'dompurify'
import MarkdownIt from 'markdown-it'

import {
  getAiAssistantMessages,
  getAiAssistantThreads,
  sendAiMessage
} from '@/api/aiAssistant'
import { $t } from '@/boot/i18n'

const props = defineProps({
  displayContextText: {
    type: String,
    default: ''
  },
  displayContextVersion: {
    type: Number,
    default: 0
  },
  minimizeButtonInPdfContainer: {
    type: Boolean,
    default: false
  }
})

const PANEL_DEFAULT_WIDTH = 408
const PANEL_MIN_WIDTH = 300
const PANEL_MAX_WIDTH = 560
const PANEL_MAX_RATIO = 0.6
const RESIZE_DISABLE_WIDTH = 1100
const RESIZE_LINE_OFFSET = 6
const RESIZE_LINE_WIDTH = 14
const HEADER_SELECTOR = '.header, q-header, [role="banner"]'
const FOOTER_SELECTOR = '.footer, q-footer, [role="contentinfo"]'
const MESSAGE_ID_STEP = 1
const SUGGESTION_SCROLL_RATIO = 0.65
const SUGGESTION_SCROLL_MIN_STEP = 120
const THREADS_PAGE_LIMIT = 20
const INPUT_MAX_HEIGHT = 90
const OPEN_STATE_STORAGE_KEY = 'ai-assistant-open-state'
const SESSION_TITLE_MAX_LENGTH = 30
const CONTENT_SELECTOR = '.stat-main'
const AI_CALLER_TAB = 'stat'
const VIEW_HISTORY = 'history'
const VIEW_CHAT = 'chat'

const markdownRenderer = new MarkdownIt({
  html: false,
  linkify: true,
  breaks: true
})

const defaultLinkOpenRenderer =
  markdownRenderer.renderer.rules.link_open ||
  ((tokens, idx, options, env, self) => self.renderToken(tokens, idx, options))

markdownRenderer.renderer.rules.link_open = (tokens, idx, options, env, self) => {
  const token = tokens[idx]
  token.attrSet('target', '_blank')
  token.attrSet('rel', 'noopener noreferrer')
  return defaultLinkOpenRenderer(tokens, idx, options, env, self)
}

const renderMarkdown = (text = '') => {
  const rawHtml = markdownRenderer.render(String(text))
  return DOMPurify.sanitize(rawHtml)
}

const renderMessageMarkdown = (message) => {
  if (!message?.text) return ''
  const text = Array.isArray(message.text)
    ? message.text.join('\n')
    : String(message.text)
  return renderMarkdown(text)
}

// --- localStorage helpers ---

const readInitialOpenState = () => {
  if (typeof window === 'undefined') return true
  const storedValue = window.localStorage.getItem(OPEN_STATE_STORAGE_KEY)
  if (storedValue === null) return true
  return storedValue === '1'
}

// --- Panel / resize state ---

const isOpen = ref(readInitialOpenState())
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
const panelTopOffset = ref(0)
const panelTopOffsetStyle = computed(() => `${panelTopOffset.value}px`)
const bodyRef = ref(null)
const inputRef = ref(null)
const suggestionsRef = ref(null)
const canScrollSuggestionsLeft = ref(false)
const canScrollSuggestionsRight = ref(false)
const inputText = ref('')
const hasFabTeleportTarget = ref(false)

// --- Chat / session state ---

const messages = ref([])
const messageId = ref(0)
const currentConversationId = ref(null)
const currentView = ref(VIEW_CHAT)
const threads = ref([])
const threadsNextToken = ref(null)
const isThreadsLoading = ref(false)
const isLoadingMoreThreads = ref(false)
const threadsError = ref(false)
const isThreadMessagesLoading = ref(false)
const selectedThreadIdForRetry = ref(null)
const isContextChipDismissed = ref(false)
const isWaitingResponse = ref(false)

let cleanup = null

const isHistoryView = computed(() => currentView.value === VIEW_HISTORY)
const isChatView = computed(() => currentView.value === VIEW_CHAT)
const hasChatSession = computed(
  () =>
    messages.value.length > 0 ||
    Boolean(currentConversationId.value) ||
    isThreadMessagesLoading.value
)
const isInteractionLocked = computed(
  () => isWaitingResponse.value || isThreadMessagesLoading.value
)
const historyButtonLabel = computed(() =>
  isHistoryView.value && hasChatSession.value
    ? $t('$aiAssistantReturnToChat')
    : $t('$aiAssistantHistoryButton')
)
const isHistoryButtonDisabled = computed(
  () => isWaitingResponse.value || (isHistoryView.value && !hasChatSession.value)
)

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

const nextMessageId = () => {
  messageId.value += MESSAGE_ID_STEP
  return messageId.value
}

const truncateSessionTitle = (title = '') => {
  const normalizedTitle = String(title)
  if (normalizedTitle.length <= SESSION_TITLE_MAX_LENGTH) {
    return normalizedTitle
  }
  return `${normalizedTitle.slice(0, SESSION_TITLE_MAX_LENGTH - 3)}...`
}

const formatSessionDate = (value) => {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  const month = date.getMonth() + 1
  const day = date.getDate()
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')
  return `${month}/${day} ${hours}:${minutes}`
}

const getDateValue = (value) => {
  if (!value) return 0
  const timestamp = Date.parse(value)
  return Number.isNaN(timestamp) ? 0 : timestamp
}

const sortThreads = (list = []) =>
  [...list].sort(
    (a, b) =>
      getDateValue(b?.updatedAt || b?.createdAt) -
      getDateValue(a?.updatedAt || a?.createdAt)
  )

const mergeThreads = (currentThreads = [], nextThreads = []) => {
  const threadMap = new Map()
  currentThreads.forEach((thread) => {
    if (thread?.id) threadMap.set(thread.id, thread)
  })
  nextThreads.forEach((thread) => {
    if (thread?.id) threadMap.set(thread.id, thread)
  })
  return sortThreads([...threadMap.values()])
}

const getThreadTitle = (thread) =>
  truncateSessionTitle(thread?.title || $t('$aiAssistantSessionDefaultTitle'))

const normalizeMessageLines = (value = '') => String(value).split('\n')

const normalizeApiMessageContent = (rawContent) => {
  if (rawContent && typeof rawContent === 'object' && !Array.isArray(rawContent)) {
    return rawContent
  }

  if (typeof rawContent !== 'string') {
    return null
  }

  try {
    const parsedContent = JSON.parse(rawContent)
    return parsedContent && typeof parsedContent === 'object' ? parsedContent : null
  } catch {
    return {
      content: rawContent
    }
  }
}

const extractApiMessageText = (normalizedContent) => {
  if (!normalizedContent || typeof normalizedContent !== 'object') {
    return ''
  }

  if (typeof normalizedContent.content === 'string') {
    return normalizedContent.content
  }

  if (Array.isArray(normalizedContent.parts)) {
    return normalizedContent.parts
      .filter((part) => part?.type === 'text' && typeof part?.text === 'string')
      .map((part) => part.text)
      .join('\n')
  }

  return ''
}

const replaceMessages = (nextMessages = []) => {
  messages.value = nextMessages
}

const mapApiMessagesToUiMessages = (apiMessages = []) => {
  const sortedMessages = [...apiMessages].sort(
    (a, b) =>
      getDateValue(a?.createdAt || a?.updatedAt) -
      getDateValue(b?.createdAt || b?.updatedAt)
  )

  messageId.value = 0

  return sortedMessages.map((message) => {
    const role = message?.role === 'user' ? 'user' : 'ai'
    const normalizedContent = normalizeApiMessageContent(message?.content)
    const requestType = normalizedContent?.metadata?.requestType || null
    const isSummaryUserMessage = role === 'user' && requestType === 'summary'
    const contentText = extractApiMessageText(normalizedContent)

    return {
      id: nextMessageId(),
      role,
      text: isSummaryUserMessage
        ? [$t('$aiAssistantSummaryTriggerLabel')]
        : normalizeMessageLines(contentText),
      displayContextText: '',
      userMessageType: isSummaryUserMessage ? 'summary' : 'normal'
    }
  })
}

const loadThreads = async ({ append = false } = {}) => {
  if (append) {
    if (!threadsNextToken.value || isThreadsLoading.value || isLoadingMoreThreads.value) {
      return threads.value
    }
  } else if (isThreadsLoading.value) {
    return threads.value
  }

  if (!append) {
    threadsError.value = false
  }

  const loadingRef = append ? isLoadingMoreThreads : isThreadsLoading
  loadingRef.value = true

  try {
    const response = await getAiAssistantThreads({
      limit: THREADS_PAGE_LIMIT,
      nextToken: append ? threadsNextToken.value : undefined
    })
    const nextThreads = sortThreads(response?.threads || [])
    threads.value = append ? mergeThreads(threads.value, nextThreads) : nextThreads
    threadsNextToken.value = response?.nextToken || null
    threadsError.value = false
    return threads.value
  } catch {
    if (!append) {
      threadsError.value = true
    }
    return threads.value
  } finally {
    loadingRef.value = false
  }
}

const retryLoadThreads = () => {
  selectedThreadIdForRetry.value = null
  loadThreads()
}

const loadMoreThreads = () => {
  loadThreads({ append: true })
}

const openHistoryView = () => {
  currentView.value = VIEW_HISTORY
  selectedThreadIdForRetry.value = null
  loadThreads()
}

const toggleHistoryView = () => {
  if (isHistoryView.value) {
    if (hasChatSession.value) {
      currentView.value = VIEW_CHAT
    }
    return
  }

  openHistoryView()
}

const openThread = async (thread) => {
  if (!thread?.id || isInteractionLocked.value) return

  selectedThreadIdForRetry.value = null
  isThreadMessagesLoading.value = true
  currentView.value = VIEW_CHAT

  try {
    const response = await getAiAssistantMessages({ threadId: thread.id })
    replaceMessages(mapApiMessagesToUiMessages(response?.messages || []))
    currentConversationId.value = thread.id
    inputText.value = ''
    resizeInput()
    await scrollToBottom()
  } catch {
    currentView.value = VIEW_HISTORY
    selectedThreadIdForRetry.value = thread.id
  } finally {
    isThreadMessagesLoading.value = false
  }
}

const retryOpenThread = () => {
  const retryThread = threads.value.find(
    (thread) => thread.id === selectedThreadIdForRetry.value
  )
  if (retryThread) {
    openThread(retryThread)
  }
}

const startNewChat = () => {
  replaceMessages([])
  messageId.value = 0
  currentConversationId.value = null
  isContextChipDismissed.value = false
  selectedThreadIdForRetry.value = null
  currentView.value = VIEW_CHAT
  inputText.value = ''
  resizeInput()
}

const initializeDefaultChatView = async () => {
  if (hasChatSession.value) {
    currentView.value = VIEW_CHAT
    return
  }

  const latestThreads = await loadThreads()
  const latestThread = Array.isArray(latestThreads) ? latestThreads[0] : null

  if (latestThread?.id) {
    await openThread(latestThread)
    return
  }

  startNewChat()
}

const dismissContextChip = () => {
  isContextChipDismissed.value = true
}

const shouldAttachDisplayData = computed(
  () => Boolean(props.displayContextText) && !isContextChipDismissed.value
)

const inputPlaceholder = computed(() =>
  shouldAttachDisplayData.value
    ? $t('$aiAssistantInputPlaceholderWithContext')
    : $t('$aiAssistantInputPlaceholder')
)

const shouldUseFabTeleport = computed(
  () => props.minimizeButtonInPdfContainer && hasFabTeleportTarget.value
)

const updateFabTeleportTarget = () => {
  if (typeof window === 'undefined') return
  hasFabTeleportTarget.value = Boolean(document.querySelector('.pdf-export-container'))
}

const initializeChat = () => {
  if (isOpen.value) {
    initializeDefaultChatView()
  }
}

// --- Content extraction ---

const getMainContentHtml = () => {
  const el = document.querySelector(CONTENT_SELECTOR)
  return el ? el.innerHTML : ''
}

const buildPrompt = (currentPrompt) => {
  const normalizedPrompt = String(currentPrompt || '').trim()
  if (!normalizedPrompt) return ''
  return normalizedPrompt
}

const buildHtml = (currentHtml) => {
  const normalizedHtml = String(currentHtml || '').trim()
  if (!normalizedHtml) return ''
  return normalizedHtml
}

// --- Send / Summarize ---

const sendMessage = async (displayText, overridePrompt, options = {}) => {
  const {
    keepUserMessage = true,
    userMessageType = 'normal',
    userMessageLabel = null
  } = options
  const content = (displayText ?? inputText.value).trim()
  if (!content || isWaitingResponse.value || isThreadMessagesLoading.value) return
  currentView.value = VIEW_CHAT

  // Build prompt
  let currentPrompt
  let currentHtml = ''
  let didAttachDisplayData = false
  if (overridePrompt) {
    if (userMessageType === 'summary') {
      currentHtml = getMainContentHtml()
      didAttachDisplayData = Boolean(currentHtml)
    }
    currentPrompt = overridePrompt
  } else if (shouldAttachDisplayData.value) {
    currentHtml = getMainContentHtml()
    didAttachDisplayData = Boolean(currentHtml)
    currentPrompt = content
  } else {
    currentPrompt = content
  }

  const prompt = buildPrompt(currentPrompt)
  const html = buildHtml(currentHtml)

  // Add user message only when required by UI behavior.
  if (keepUserMessage) {
    const displayContextText =
      userMessageType === 'summary'
        ? ''
        : shouldAttachDisplayData.value
          ? props.displayContextText
          : ''
    messages.value.push({
      id: nextMessageId(),
      role: 'user',
      text: [userMessageLabel || content],
      displayContextText,
      userMessageType
    })
  }

  // Clear input
  inputText.value = ''
  resizeInput()

  // Show typing indicator
  const typingId = nextMessageId()
  messages.value.push({ id: typingId, role: 'ai', text: [], typing: true })
  scrollToBottom()

  // Call API
  isWaitingResponse.value = true
  try {
    const requestType = userMessageType === 'summary' ? 'summary' : 'chat'
    const aiMessageId = nextMessageId()
    const aiMessage = { id: aiMessageId, role: 'ai', text: [''] }

    const response = await sendAiMessage({
      prompt,
      html: html || undefined,
      conversationId: currentConversationId.value || undefined,
      tab: AI_CALLER_TAB,
      requestType,
      onMessage: (chunk) => {
        // Remove typing indicator if still there on first chunk
        const typingIndex = messages.value.findIndex((m) => m.id === typingId)
        if (typingIndex !== -1) {
          messages.value.splice(typingIndex, 1)
          messages.value.push(aiMessage)
        }
        // リアクティブ配列経由でProxy越しに更新し、DOM再描画をトリガーする
        const msg = messages.value.find((m) => m.id === aiMessageId)
        if (msg) {
          msg.text = [msg.text[0] + chunk]
        }
        scrollToBottom()
      }
    })

    if (response.conversationId) {
      currentConversationId.value = response.conversationId
    }

    if (didAttachDisplayData) {
      isContextChipDismissed.value = true
    }

    // Ensure typing indicator is removed even if onMessage was never called (e.g. empty response)
    const typingIndex = messages.value.findIndex((m) => m.id === typingId)
    if (typingIndex !== -1) {
      messages.value.splice(typingIndex, 1)
      messages.value.push(aiMessage)
    }

    loadThreads()
  } catch (error) {
    const status = error?.response?.status
    const errorMessage = status === 504
      ? $t('$aiAssistantErrorTooLargeData')
      : $t('$aiAssistantErrorGeneric')
    const typingIndex = messages.value.findIndex((m) => m.id === typingId)
    if (typingIndex !== -1) messages.value.splice(typingIndex, 1)
    messages.value.push({
      id: nextMessageId(),
      role: 'ai',
      text: [errorMessage]
    })
  } finally {
    isWaitingResponse.value = false
    scrollToBottom()
  }
}

const summarizePageData = () => {
  if (isInteractionLocked.value) return
  const html = getMainContentHtml()
  if (!html) return
  const summaryPrompt = $t('$aiAssistantSummaryPrompt')
  sendMessage(summaryPrompt, summaryPrompt, {
    keepUserMessage: true,
    userMessageType: 'summary',
    userMessageLabel: $t('$aiAssistantSummaryTriggerLabel')
  })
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

const syncSuggestionScrollState = async () => {
  await nextTick()
  updateSuggestionScrollState()
  window.requestAnimationFrame(updateSuggestionScrollState)
}

const resizeInput = () => {
  const input = inputRef.value
  if (!input) return
  input.style.height = 'auto'
  input.style.height = `${Math.min(input.scrollHeight, INPUT_MAX_HEIGHT)}px`
}

onMounted(() => {
  initializeChat()
  updateFabTeleportTarget()
  updateLineMetrics()
  resizeInput()
  syncSuggestionScrollState()
  window.addEventListener('scroll', updateLineMetrics, { passive: true })
  window.addEventListener('resize', updateFabTeleportTarget)
  window.addEventListener('resize', updateSuggestionScrollState)
  window.addEventListener('resize', updateLineMetrics)
  scrollToBottom()
})

onBeforeUnmount(() => {
  if (cleanup) cleanup()
  window.removeEventListener('scroll', updateLineMetrics)
  window.removeEventListener('resize', updateFabTeleportTarget)
  window.removeEventListener('resize', updateSuggestionScrollState)
  window.removeEventListener('resize', updateLineMetrics)
})

watch(isOpen, async (value) => {
  if (typeof window === 'undefined') return
  window.localStorage.setItem(OPEN_STATE_STORAGE_KEY, value ? '1' : '0')

  if (!value) {
    await nextTick()
    updateFabTeleportTarget()
    return
  }

  await nextTick()
  updateLineMetrics()
  syncSuggestionScrollState()
  initializeDefaultChatView()
})

watch(
  () => props.displayContextVersion,
  () => {
    isContextChipDismissed.value = false
  }
)

watch(shouldAttachDisplayData, (value) => {
  if (!isChatView.value) return
  if (!value) {
    updateSuggestionScrollState()
    return
  }
  syncSuggestionScrollState()
})

watch(currentView, async (value) => {
  await nextTick()
  updateLineMetrics()
  resizeInput()

  if (value === VIEW_CHAT) {
    syncSuggestionScrollState()
    scrollToBottom()
    return
  }

  const body = bodyRef.value
  if (body) {
    body.scrollTop = 0
  }
})
</script>

<style scoped lang="scss">
.ai-assistant {
  --ai-panel-bottom-offset: 56px;
  --ai-content-padding-right: 12px;
  --ai-content-padding-left: 20px;

  align-self: flex-start;
  container-type: inline-size;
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

.ai-messages.is-history {
  gap: 0;
  padding: 0;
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
  font-size: 14px;
  gap: 6px;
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
  transition: background-color 0.2s ease;
  white-space: nowrap;
}

.ai-header-action:disabled {
  cursor: default;
  opacity: 0.6;
}

.ai-header-action:not(:disabled):hover {
  background: #177351;
}

.ai-header-action--secondary {
  background: #fff;
  border: 1px solid #c5cdd8;
  color: #3a4a5c;
}

.ai-header-action__label {
  white-space: nowrap;
}

.ai-header-action--icon {
  justify-content: center;
  padding: 8px;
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

.ai-icon-btn {
  align-items: center;
  background: transparent;
  border: 1px solid #dbe3f1;
  border-radius: 6px;
  color: #2b3b5c;
  cursor: pointer;
  display: inline-flex;
  height: 28px;
  justify-content: center;
  padding: 0;
  width: 28px;
}

.ai-icon-btn:hover {
  background: #e2e7f0;
  color: #1f2a44;
}

.ai-history__state {
  align-items: center;
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 24px 16px;
}

.ai-history__status {
  align-items: center;
  color: #6b7a99;
  display: flex;
  font-size: 12px;
  gap: 8px;
  justify-content: center;
  padding: 14px 12px;
  text-align: center;
}

.ai-history__status--error {
  background: #fff6f4;
  border-bottom: 1px solid #f0d7d1;
  border-top: 1px solid #f0d7d1;
  color: #b54a3c;
  flex-direction: column;
}

.ai-history__status-action,
.ai-history__action {
  background: #fff;
  border: 1px solid #c5cdd8;
  border-radius: 999px;
  color: #3a4a5c;
  cursor: pointer;
  font-size: 12px;
  font-weight: 600;
  padding: 6px 12px;
}

.ai-history__status-action:hover,
.ai-history__action:hover {
  background: #edf1f8;
}

.ai-history__status-action:disabled,
.ai-history__action:disabled {
  cursor: default;
  opacity: 0.6;
}

.ai-history__action--more {
  align-self: center;
  margin: 12px auto 16px;
}

.ai-history__footer {
  display: flex;
  justify-content: center;
  padding: 16px 12px 20px;
}

.ai-history__new-chat {
  align-items: center;
  background: #fff;
  border: 1px solid #c5cdd8;
  border-radius: 999px;
  color: #3a4a5c;
  cursor: pointer;
  display: inline-flex;
  font-size: 12px;
  font-weight: 600;
  gap: 8px;
  justify-content: center;
  min-height: 36px;
  padding: 8px 16px;
}

.ai-history__new-chat:hover {
  background: #edf1f8;
}

.ai-history__new-chat:disabled {
  cursor: default;
  opacity: 0.6;
}

.ai-history__empty {
  color: #94a0b3;
  font-size: 12px;
  padding: 20px 0;
  text-align: center;
}

.ai-history__label {
  color: #6b7a99;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.04em;
  margin-bottom: 0;
  padding: 8px 12px 4px;
}

.ai-history__item {
  align-items: center;
  background: #f6f8fc;
  border: 1px solid #e2e7f0;
  border-left: 0;
  border-radius: 0;
  border-right: 0;
  cursor: pointer;
  display: flex;
  gap: 8px;
  justify-content: space-between;
  padding: 8px 12px;
  text-align: left;
  width: 100%;
}

.ai-history__item:disabled {
  cursor: default;
  opacity: 0.6;
}

.ai-history__item:hover {
  background: #edf1f8;
  border-color: #ccd5e4;
}

.ai-history__item:disabled:hover {
  background: #f6f8fc;
  border-color: #e2e7f0;
}

.ai-history__item-title {
  color: #1f2a44;
  flex: 1 1 auto;
  font-size: 12px;
  font-weight: 500;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.ai-history__item-date {
  color: #94a0b3;
  flex: 0 0 auto;
  font-size: 11px;
  white-space: nowrap;
}

.ai-context-chip {
  align-items: center;
  align-self: flex-start;
  background: #edf1f6;
  border: 1px solid #d7dee9;
  border-radius: 999px;
  color: #43526a;
  display: inline-flex;
  font-size: 11px;
  gap: 8px;
  max-width: 100%;
  padding: 4px 10px 4px 6px;
  width: fit-content;
}

.ai-context-chip__remove {
  align-items: center;
  background: #d7dee9;
  border: 0;
  border-radius: 999px;
  color: #3f4d63;
  cursor: pointer;
  display: inline-flex;
  flex: 0 0 auto;
  height: 18px;
  justify-content: center;
  padding: 0;
  width: 18px;
}

.ai-context-chip__remove:hover {
  background: #c8d1df;
}

.ai-context-chip__text {
  overflow-wrap: anywhere;
  white-space: normal;
  word-break: break-word;
}

.ai-open-fab {
  align-items: center;
  background: #1f8a63;
  border: 0;
  border-radius: 999px;
  box-shadow: 0 4px 12px rgb(31 138 99 / 30%);
  color: #fff;
  cursor: pointer;
  display: inline-flex;
  height: 50px;
  justify-content: center;
  position: fixed;
  right: 16px;
  top: 90px;
  width: 50px;
  z-index: 30;
}

.ai-open-fab--inline {
  margin-left: 10px;
  pointer-events: auto;
  position: relative;
  right: auto;
  top: auto;
  transform: translateY(-20px);
  z-index: 21;
}

.ai-open-fab:hover {
  box-shadow: 0 6px 16px rgb(31 138 99 / 40%);
  filter: brightness(1.08);
}

@media (width <= 768px) {
  .ai-open-fab {
    height: 45px;
    width: 45px;
  }
}

.ai-footer {
  border-top: 1px solid #e2e7f0;
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
  gap: 8px;
  padding: 8px var(--ai-content-padding-right) 12px var(--ai-content-padding-left);
}

.ai-message {
  display: flex;
  gap: 10px;
  max-width: 100%;
}

.ai-message.is-user {
  justify-content: flex-end;
}

.ai-message.is-summary-user {
  margin-top: 8px;
  width: 100%;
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

.ai-summary-separator {
  align-items: center;
  display: flex;
  justify-content: center;
  position: relative;
  width: 100%;
}

.ai-summary-separator::before {
  border-top: 1px solid #c9ced6;
  content: '';
  left: 0;
  position: absolute;
  right: 0;
  top: 50%;
  transform: translateY(-50%);
}

.ai-summary-separator__label {
  background: #fff;
  border: 1px solid #b6bdc8;
  border-radius: 999px;
  color: #3f4753;
  font-size: 11px;
  font-weight: 700;
  line-height: 1;
  padding: 6px 12px;
  position: relative;
  z-index: 1;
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

.ai-message__context-note {
  background: #edf1f6;
  border: 1px solid #d7dee9;
  border-radius: 999px;
  color: #43526a;
  display: inline-block;
  font-size: 11px;
  line-height: 1.4;
  margin-bottom: 8px;
  max-width: 100%;
  padding: 4px 10px;
  white-space: normal;
  word-break: break-word;
}

.ai-message__markdown {
  color: inherit;
  font-size: 12px;
  line-height: 1.6;
}

:deep(.ai-message__markdown > :first-child) {
  margin-top: 0;
}

:deep(.ai-message__markdown > :last-child) {
  margin-bottom: 0;
}

:deep(.ai-message__markdown p) {
  margin: 0 0 6px;
  word-break: break-word;
}

:deep(.ai-message__markdown ul),
:deep(.ai-message__markdown ol) {
  margin: 0 0 6px;
  padding-left: 18px;
}

:deep(.ai-message__markdown li) {
  margin: 2px 0;
}

:deep(.ai-message__markdown h1),
:deep(.ai-message__markdown h2),
:deep(.ai-message__markdown h3),
:deep(.ai-message__markdown h4) {
  font-size: 13px;
  margin: 0 0 6px;
}

:deep(.ai-message__markdown a) {
  color: #2f7cff;
  text-decoration: underline;
}

:deep(.ai-message__markdown code) {
  background: rgb(255 255 255 / 18%);
  border-radius: 4px;
  font-family: ui-monospace, sfmono-regular, menlo, monospace;
  font-size: 11px;
  padding: 1px 4px;
}

:deep(.ai-message__markdown pre) {
  background: rgb(255 255 255 / 12%);
  border-radius: 8px;
  margin: 0 0 6px;
  overflow-x: auto;
  padding: 10px;
}

:deep(.ai-message__markdown pre code) {
  background: transparent;
  padding: 0;
}

:deep(.ai-message__markdown blockquote) {
  border-left: 3px solid rgb(255 255 255 / 45%);
  margin: 0 0 6px;
  padding-left: 10px;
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
  align-items: flex-start;
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-bottom: 10px;
  padding: 10px 14px;
}

.ai-typing__dots {
  display: inline-flex;
  gap: 6px;
}

.ai-typing__dots span {
  animation: pulse 1.2s infinite ease-in-out;
  background: #9aa6bd;
  border-radius: 50%;
  display: inline-block;
  height: 6px;
  width: 6px;
}

.ai-typing__dots span:nth-child(2) {
  animation-delay: 0.2s;
}

.ai-typing__dots span:nth-child(3) {
  animation-delay: 0.4s;
}

.ai-typing__hint {
  color: #6b7485;
  font-size: 11px;
  line-height: 1.5;
  margin: 0;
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
  transition: background-color 0.2s ease;
  width: 30px;
}

.ai-send:disabled {
  cursor: default;
  opacity: 0.65;
}

.ai-send:not(:disabled):hover {
  background: #1f6af0;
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
    display: none;
  }

  .ai-resize-handle {
    display: none;
  }

  .ai-resize-line {
    display: none;
  }

  .ai-open-fab {
    display: none;
  }
}

@container (max-width: 400px) {
  .ai-header-action__label {
    display: none;
  }

  .ai-header-action {
    padding: 8px;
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
