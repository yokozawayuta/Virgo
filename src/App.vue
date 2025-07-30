<template>
  <router-view />
</template>

<script>
import { defineComponent, onMounted } from 'vue'

import { ElMessage } from 'element-plus'
/**
 * 判断js资源是否返回404状态码
 * @param url
 * @return {Promise<any>}
 */
function isScript404(url) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    xhr.open('HEAD', url, false)

    xhr.onreadystatechange = function () {
      if (xhr.readyState === XMLHttpRequest.DONE && xhr.status === 404) {
        resolve(true)
        return
      }

      resolve(false)
    }

    xhr.send()
  })
}

/**
 * 处理错误函数
 * @param e
 */
async function handleError(e) {
  console.error('script resource load error....')

  const script = e.target
  const SCRIPT = 'SCRIPT'
  const tagName = script.tagName
  const src = script.src

  // js资源网络请求失败
  if (SCRIPT === tagName && script.src.includes(`${process.env.BASEURL}`)) {
    const bool = await isScript404(src)
    if (!bool) {
      return
    }

    ElMessage({
      message: '新しいバージョンが見つかりました。アップグレード中....',
      duration: 3000,
      type: 'warning',
      onClose: () => {
        window.location.reload(true)
      }
    })
  }
}

// 绑定事件
window.addEventListener('error', handleError, true)

export default defineComponent({
  name: 'App',
  setup(prop, { emit }) {
    function loadChatbotScript() {
      const script = document.createElement('script')
      script.type = 'module'
      if (process.env.ENV === 'prod' || process.env.ENV === 'pre') {
        script.src = 'https://d14ifumrc50y8y.cloudfront.net/chatbot-element.js'
      } else {
        script.src = 'https://di8go1g6kfsza.cloudfront.net/chatbot-element-v2.js'
        // script.src = '/chatbot-element.js'
      }
      // スクリプトエラー時のハンドラーを設定
      script.onerror = handleError
      document.body.appendChild(script)
    }

    onMounted(() => {
      loadChatbotScript()
    })
  }
})
</script>
