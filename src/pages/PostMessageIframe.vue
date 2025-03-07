<script setup>
import {ref, onMounted, onUnmounted} from 'vue'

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
// const eventMessage = ref('まだ') // イベント受信メッセージ

// // const getAllowedOriginPattern = () => {
// //   const basePattern = '^https:\\/\\/(addon|addon-staging|addon-develop)\\.nint\\.jp'
// //   if (process.env.NODE_ENV === 'testb') {
// //     return new RegExp(`${basePattern}(?::8083)?$`)
// //   }
// //   return new RegExp(`${basePattern}$`)
// // }

// onMounted(() => {
//   const sessionId = document.cookie.match(/PHPSESSID=([^;]+)/)?.[1]
//   if (sessionId) {
//     id.value = Buffer.from(sessionId).toString('base64')
//   }

//   window.addEventListener("message", (event) => {
//     // const allowedOriginPattern = getAllowedOriginPattern()
//     // if (allowedOriginPattern.test(event.origin)) {
//       event.source.postMessage({ base64Phpsessid: id.value }, event.origin)
//       if(event){
//         eventMessage.value = event
//       }
//     // }
//   })
// })

const receivedRequest = ref('1');

// メッセージ受信関数
const handleMessage = (event) => {
  receivedRequest.value = 'handleMessage'
  // 許可されたオリジンの確認（セキュリティ対策）
  const allowedOriginPattern = /^https:\/\/localhost:8082$/; // 適切なオリジンに変更
  if (!allowedOriginPattern.test(event.origin)) {
    receivedRequest.value = '許可されていないオリジンからのメッセージ:' + event.origin;
    return;
  }

  // `event.data` の中に送信されたデータがある
  if (event.data && event.data.request === 'PHPSESSID') {
    // クッキーから PHPSESSID を取得
    const sessionId = document.cookie.match(/PHPSESSID=([^;]+)/)?.[1] || 'セッションなし';
    receivedRequest.value = `受信したリクエスト: ${event.data.request}, 返す値: ${sessionId}`;

    // 返信を送信
    event.source.postMessage({ response: sessionId }, event.origin);
  } else {
    const sessionId = document.cookie.match(/PHPSESSID=([^;]+)/)?.[1] || 'セッションなし';
    event.source.postMessage({ response: sessionId }, event.origin);
    receivedRequest.value = 'event.data.requestがない'
  }
};
// const handleMessage = (event) => {
//   console.log(event)
// }

// コンポーネントのマウント時にイベントリスナーを追加
onMounted(() => {
  const sessionId = document.cookie.match(/PHPSESSID=([^;]+)/)?.[1]
  if (sessionId) {
    id.value = Buffer.from(sessionId).toString('base64')
  }
  // window.addEventListener('message', handleMessage);
  window.addEventListener('message', handleMessage);
});

// コンポーネントが破棄される際にイベントリスナーを削除（メモリリーク防止）
onUnmounted(() => {
  window.removeEventListener('message', handleMessage);
})
</script>

<template>
<div class="id">
  {{ id
    ? '本機能を利用可能です。'+id
    : '本機能は、Nint ECommerce (https://ec.nint.jp)にログインしている場合にご利用いただけます'
  }}
  <p v-if="receivedRequest">{{ receivedRequest }}</p>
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
