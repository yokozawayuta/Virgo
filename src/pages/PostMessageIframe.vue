<script setup>
import {ref, onMounted, onUnmounted} from 'vue'

//
// このページは、ID を許可されたオリジンからの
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
const MESSAGES = {
  notAllowedDomain: '許可されていないオリジンからのメッセージです:',
  noSession: 'セッションなし',
  receivedRequest: '受信したリクエスト:',
  responseValue: '返す値:',
  available: '本機能を利用可能です。',
  nowChecking: 'ログインをチェックしています…',
  description: 'ログインセッションがありません。本機能はNint ECommerce (https://ec.nint.jp)にログインしている場合にご利用いただけます'
}

const id = ref('')
const receivedRequest = ref('init');

const getAllowedOriginPattern = () => {
 const basePattern = '^https:\\/\\/(addon|addon-staging|addon-develop)\\.nint\\.jp'
 if (process.env.NODE_ENV === 'development') {
    const testbPattern = '^https:\\/\\/localhost:808[0-9]$'
    return new RegExp(`(${basePattern}|${testbPattern})`)
  }
 return new RegExp(`${basePattern}$`)
}

const handleMessage = (event) => {
  receivedRequest.value = 'handleMessage'
  const allowedOriginPattern = getAllowedOriginPattern()
  if (!allowedOriginPattern.test(event.origin)) {
    receivedRequest.value = MESSAGES.notAllowedDomain + event.origin
    return
  }

  if (event.data && event.data.request === 'PHPSESSID') {
    id.value = document.cookie.match(/PHPSESSID=([^;]+)/)?.[1] || MESSAGES.noSession
    receivedRequest.value = `${MESSAGES.receivedRequest} ${event.data.request}, ${MESSAGES.responseValue} ${id.value}`
    event.source.postMessage({ response: id.value }, event.origin)
  }
}

onMounted(() => {
  if(window === "undefined") {
    return
  }
  window.addEventListener('message', handleMessage)
})

/*
* コンポーネントが破棄される際にイベントリスナーを削除（メモリリーク防止）
* 组件被销毁时删除事件侦听器（防止内存泄漏）
*/
onUnmounted(() => {
  if(window === "undefined") {
    return
  }
  window.removeEventListener('message', handleMessage)
})
</script>

<template>
<div class="id">
  {{ id && id !== MESSAGES.noSession
    ? MESSAGES.available
    : id === MESSAGES.noSession
      ? MESSAGES.description
      : MESSAGES.nowChecking
  }}
  <p v-if="receivedRequest" class="invisible">{{ receivedRequest }}</p>
</div>
</template>

<style lang="scss">
.id {
  color: #999;
  font-size: 10px;
}

.q-header, .q-footer{
  display: none;
}

.mbgWhite {
  background-color: #fff!important;
}
</style>
