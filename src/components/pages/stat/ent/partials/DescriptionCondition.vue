<script setup>
const prop = defineProps({
  scope: {}
})

/**
 * 文字列をトリミングします。末尾には"..."追加
 * @param {string} text - 文字列
 * @returns {string} トリミングされた文字列
 */
const trim = (text) => {
  const MAX = 200
  if(text.length > MAX){
    const result = text.slice(0, MAX) +'...'
    return result
  } else {
    return text
  }
}
</script>
<template>
  <div>
    <span>
      {{ trim(prop.scope.row.description) }}
    </span>
  </div>
</template>
