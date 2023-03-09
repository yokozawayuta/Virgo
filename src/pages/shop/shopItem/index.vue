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
import { reactive, toRefs } from 'vue'
export default {
  setup() {
    const route = useRouter()
    const state = reactive({
      shopName: '',
      shopId: '',
      breadCrumb: [route.currentRoute.value.query?.Cpage || 'rakuten', 'ショップ分析 ', ' ショップ一覧']
    })
    console.log(route.currentRoute.value.query)
    return {
      ...toRefs(state)
    }
  }
}
</script>
export default {
  name: 'Index',
