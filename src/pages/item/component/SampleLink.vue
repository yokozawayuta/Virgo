<template>
  <div>
    <!-- <router-link :to="{ name: 'searchItem', state: { catalogId: 0 } }">Search</router-link> -->
    <a @click="link('searchItem', { catalogId: 0 })">Search</a>
    |
    <!-- <router-link to="catalogList">CatalogList</router-link> -->
    <a @click="link('catalogList', {})">CatalogList</a>
    |
    <a @click="link('itemListItem', { catalogId: 0 })">ALL</a>
    |
    <a @click="link('itemListItem', { catalogId: 34635 })">Folder</a>
    |
    <a @click="link('itemTrend', { catalogId: 34635 })">trend</a>
    |
    <a @click="link('itemTrack', { catalogId: 34635 })">track</a>
    |
    <a @click="link('itemListTracks', { catalogId: 0, type: 'price' })">
      Price
    </a>
    |
    <a @click="link('itemListTracks', { catalogId: 0, type: 'title' })">
      Title
    </a>
  </div>
</template>

<script>
import { defineComponent } from 'vue'
import { useRouter } from 'vue-router'

export default defineComponent({
  name: 'SampleLink',
  setup() {
    const router = useRouter()
    const link = (name, state) => {
      if (router.currentRoute.value.name !== name) {
        router.push({ name, state })
      } else {
        router.push({ name, state, query: { type: 0 } })
      }
    }
    return {
      link
    }
  }
})
</script>

<style lang="scss" scoped></style>
