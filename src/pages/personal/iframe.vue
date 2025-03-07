<script setup>
import {ref, onMounted} from 'vue'

import { Buffer } from 'buffer'

// このページは、ブラウザのID を
// base64形式で申し訳程度にエンコードし、許可されたオリジンからの
// メッセージイベントに対応して送信するためのページです。
// iframeを使用して、異なるページ間でこのデータを共有します。
//
// ** 注意 **
// このページは、特定の機能を実装するために必要なページです。
// 不必要に消さないでください。iframeを通じて
// 他のページとの通信ができるように設計されています。
//
// 具体的な動作:
// 1. クッキーからIDを取得し、base64にエンコードします。
// 2. 許可されたオリジンからのメッセージを待ち受け、
//    受信した場合は、IDを含んだメッセージを送信元に返します。
//
// セキュリティ:
// 送信元のオリジンをチェックし、信頼されたオリジンからの
// アクセスのみ受け入れています。
//

const id = ref('')

const getAllowedOriginPattern = () => {
  const basePattern = '^https:\\/\\/(addon|addon-staging|addon-develop)\\.nint\\.jp'
  if (process.env.NODE_ENV === 'testb') {
    return new RegExp(`${basePattern}(?::8082)?$`)
  }
  return new RegExp(`${basePattern}$`)
}

onMounted(() => {
  const sessionId = document.cookie.match(/PHPSESSID=([^;]+)/)?.[1]
  if (sessionId) {
    id.value = Buffer.from(sessionId).toString('base64')
  }

  window.addEventListener("message", (event) => {
    const allowedOriginPattern = getAllowedOriginPattern()
    if (allowedOriginPattern.test(event.origin)) {
      event.source.postMessage({ base64Phpsessid: id.value }, event.origin)
    }
  })
})
</script>

<template>
<div class="id">
  {{ id }}
</div>
</template>

<style lang="scss">
.id {
  color: #fff;
  font-size: 10px;
}

.q-header, .q-footer{
  display: none;
}

.mbgWhite {
  background-color: #fff!important;
}
</style>
