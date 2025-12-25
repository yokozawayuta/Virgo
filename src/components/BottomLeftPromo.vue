<template>
  <transition name="fade">
    <q-card v-if="visible" class="blp-card" flat bordered>
      <q-btn
        class="blp-close"
        dense
        flat
        round
        icon="close"
        @click="close"
        aria-label="close"
      />

      <a
        :href="resolvedLink"
        target="_blank"
        rel="noopener"
        class="blp-link"
        aria-label="promo"
      >
        <img :src="resolvedImage" class="blp-image" :alt="alt" loading="lazy" />
      </a>

      <a
        :href="resolvedLink"
        target="_blank"
        rel="noopener"
        class="blp-text blp-text-link"
        aria-label="promo-text"
      >
        {{ resolvedText }}
      </a>
    </q-card>
  </transition>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'

import defaultBannerImg from 'assets/img/questionnaire.png'

import { getActiveBanner } from '@/api/base'

/**
 * 1 週間（ミリ秒）
 */
const ONE_WEEK_MS = 7 * 24 * 60 * 60 * 1000

const props = defineProps({
  link: {
    type: String,
    default: 'https://share.hsforms.com/1hz9tVFQISBWacrJr-Apcng3vplx'
  },
  alt: { type: String, default: 'promotion' },
  storageKey: { type: String, default: 'blp_closed' },
  defaultShow: { type: Boolean, default: false },
  showDelayMs: { type: Number, default: 0 }
})

const apiData = ref(null)

const resolvedLink = computed(() =>
  apiData.value && apiData.value.banner_url
    ? apiData.value.banner_url
    : props.link || ''
)

const resolvedImage = computed(() =>
  apiData.value && apiData.value.image_url
    ? apiData.value.image_url
    : defaultBannerImg
)

const resolvedText = computed(() =>
  apiData.value && apiData.value.banner_text
    ? apiData.value.banner_text
    : 'イベントはこちら >>'
)

const visible = ref(false)

onMounted(async () => {
  try {
    const closedAt = localStorage.getItem(props.storageKey)
    const now = Date.now()
    const shouldShow = !closedAt || now - parseInt(closedAt, 10) >= ONE_WEEK_MS

    if (shouldShow) {
      // Only fetch banner data when needed
      try {
        const res = await getActiveBanner()
        if (res?.data?.success && res.data.data) {
          if (res.data.data.banner) {
            apiData.value = res.data.data.banner
          } else {
            visible.value = false
            return
          }
        }
      } catch (e) {
        // ignore API errors, use default content
      }

      if (props.showDelayMs > 0) {
        setTimeout(() => {
          visible.value = true
        }, props.showDelayMs)
      } else {
        visible.value = true
      }
    } else {
      visible.value = false
    }
  } catch (_) {
    visible.value = true
  }
})

function close() {
  visible.value = false
  try {
    localStorage.setItem(props.storageKey, Date.now().toString())
  } catch (_) {}
}
</script>

<style scoped lang="scss">
.blp-card {
  background: #fff;
  border-radius: 16px;
  bottom: 16px;
  box-shadow: 0 8px 24px rgb(0 0 0 / 18%);
  left: 16px;
  max-width: 520px;
  overflow: visible;
  position: fixed;
  width: min(250px, 38vw);
  z-index: 9999;
}

.blp-close {
  backdrop-filter: blur(2px);
  background: rgba(255 255 255 / 85%);
  border: 1px solid #ccc;
  position: absolute;
  right: 0;
  top: 0;
  transform: translate(50%, -50%);
  z-index: 2;
}

.blp-link {
  display: block;
  line-height: 0;
  overflow: hidden;
}

.blp-image {
  border-radius: 16px 16px 0 0;
  display: block;
  height: auto;
  max-height: 240px;
  object-fit: cover;
  width: 100%;
}

.blp-text {
  background: #fff;
  border-top: 1px solid #eee;
  color: #333;
  font-size: 14px;
  font-weight: 500;
  padding: 8px 12px;
  text-align: center;
}

.blp-text-link {
  border-bottom-left-radius: 16px;
  border-bottom-right-radius: 16px;
  cursor: pointer;
  display: block;
  text-decoration: none;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
