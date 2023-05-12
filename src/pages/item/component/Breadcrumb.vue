<template>
  <div class="breadCrumb">
    <template v-for="(item, index) in breadCrumb" :key="index">
      <span class="split" v-if="index !== 0">></span>
      <span>{{ item }}</span>
    </template>
  </div>
</template>
<script>
import { defineComponent, reactive, toRefs } from 'vue'
import { useRouter } from 'vue-router'
import { $t } from 'src/boot/i18n'

export default defineComponent({
  name: 'itemBreadcrumb',
  setup() {
    const route = useRouter()
    const state = reactive({
      breadCrumb: [],
      market: route.currentRoute.value.query?.Cpage || 'rakuten',
      here: ''
    })
    // console.log(history.state)
    const path = route.currentRoute.value.path
    const query = route.currentRoute.value.query
    switch (path) {
      case '/item/catalogList':
        state.here = $t('$allFolders')
        break

      case '/item/search':
        state.here = $t('$searchItem')
        break

      case '/item/itemList':
        if (query.catalogId === 0 || history.state.catalogId === 0) {
          state.here = $t('$itemAll')
        } else {
          state.here = 'フォルダの名前'
        }
        break

      case '/item/itemListTrack':
        if (query.type === 'price' || history.state.type === 'price') {
          state.here = $t('$itemListTrackPrice')
        } else if (query.type === 'title') {
          state.here = $t('$itemListTrackTitle')
        }
        break

      default:
        state.here = 'unknown'
    }

    state.breadCrumb.push(
      state.market.replace(state.market[0], state.market[0].toUpperCase()),
      $t('$itemAnalysis'),
      state.here
    )
    return {
      ...toRefs(state)
    }
  }
})
</script>
<style scoped lang="scss"></style>
