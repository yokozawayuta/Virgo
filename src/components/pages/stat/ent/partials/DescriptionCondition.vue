<script setup>
const prop = defineProps({
  scope: {}
})

const trim = (text) => {
  const MAX = 100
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
    <span>{{ trim(prop.scope.row.description) }}</span>
  </div>
</template>
<style scoped lang="scss">
div {
  span {
    display: inherit;
  }
}
</style>
