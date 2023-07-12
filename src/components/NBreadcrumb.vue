<template>
  <div class="breadCrumb">
    <template v-for="(item, index) in breadcrumb" :key="index">
      <span class="split" v-if="index !== 0">></span>
      <span :class="{ link: !!item.linkName }" @click="linkTo(item)">
        {{ item.label }}
      </span>
    </template>
  </div>
</template>
<script>
// query mustn't be obj or arr
// must set param before add breadcrumb

import { computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useStore } from 'vuex'
export default {
  name: 'NBreadcrumb',
  setup() {
    const route = useRoute()
    const router = useRouter()

    const store = useStore()
    const breadcrumb = computed(() => store.state.breadcrumb.breadcrumb)
    watch(
      () => store.state.breadcrumb.refresh,
      () => {
        store.dispatch('breadcrumb/init')
      }
    )
    // link
    const linkTo = ({ linkName, linkQuery }) => {
      const mall =
        route.query?.Cpage !== 'rakuten' ? { Cpage: route.query?.Cpage } : {}
      router.push({ name: linkName, query: { ...mall, ...linkQuery } })
    }

    return {
      breadcrumb,
      linkTo
    }
  }
}
</script>
