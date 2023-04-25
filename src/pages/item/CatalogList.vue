<template>
  Categotylist
  <SampleLink />
  <WordList />
</template>

<script>
import { defineComponent } from 'vue'
import SampleLink from './component/SampleLink'
import WordList from './component/WordList'

export default defineComponent({
  name: 'CatalogList',
  components: { SampleLink, WordList },
  setup() {
    return {}
  }
})
</script>

<style lang="scss" scoped></style>
