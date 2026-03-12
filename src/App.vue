<template>
  <router-view />
</template>

<script>
import { defineComponent, onBeforeUnmount, onMounted } from 'vue'

import { ElMessage } from 'element-plus'

import { $t } from '@/boot/i18n'
import { createAppAssetScriptErrorHandler } from '@/util/appAssetReloadRecovery'

export default defineComponent({
  name: 'App',
  setup() {
    const handleAppAssetScriptError = createAppAssetScriptErrorHandler({
      baseUrl: process.env.BASEURL || '/',
      onUpgradeDetected: ({ reload }) => {
        ElMessage({
          message: $t('$assetUpgradeInProgress'),
          duration: 3000,
          type: 'warning',
          onClose: reload
        })
      },
      onUpgradeFailed: () => {
        ElMessage({
          message: $t('$assetUpgradeFailed'),
          duration: 4000,
          type: 'error'
        })
      }
    })

    function handleChatbotScriptError(event) {
      const src = event?.target?.src || 'unknown'
      console.error(`[chatbot-element] script load failed: ${src}`)
    }

    function getCacheVersion() {
      const now = new Date();
      return `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}${String(now.getHours()).padStart(2, '0')}${String(now.getMinutes()).padStart(2, '0')}`
    }

    function loadChatbotScript() {
      const script = document.createElement('script')
      script.type = 'module'

      const version = getCacheVersion();

      if (process.env.ENV === 'prod' || process.env.ENV === 'pre') {
        script.src = `https://d14ifumrc50y8y.cloudfront.net/chatbot-element.js?v=${version}`
      } else {
        script.src = `https://di8go1g6kfsza.cloudfront.net/chatbot-element.js?v=${version}`
      }
      // chatbot scriptのエラーはアセット復旧処理と分離する
      script.onerror = handleChatbotScriptError
      document.body.appendChild(script)
    }

    window.addEventListener('error', handleAppAssetScriptError, true)

    onMounted(() => {
      loadChatbotScript()
    })

    onBeforeUnmount(() => {
      window.removeEventListener('error', handleAppAssetScriptError, true)
    })
  }
})
</script>
