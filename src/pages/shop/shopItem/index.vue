<template>
  <div>
    <div class="breadCrumb">
      <template v-for="(item, index) in breadCrumb" :key="index">
        <span class="split" v-if="index !== 0"> > </span>
        <span>{{ item }}</span>
      </template>
    </div>
  </div>
</template>
<script>
import { useRouter } from 'vue-router'
export default {
  setup() {
    const route = useRouter()
    const breadCrumb = [route.currentRoute.value.query?.Cpage || 'rakuten', 'ショップ分析 ', ' ショップ一覧']
    return { breadCrumb }
  }
}
</script>
export default {
  name: 'Index',
