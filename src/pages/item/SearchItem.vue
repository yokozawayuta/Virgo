<template>
  SearchItem params.catalogId:{{ catalogId }}
  <SampleLink />
  <WordList />
</template>

<script>
import { defineComponent, ref } from 'vue'
import SampleLink from './component/SampleLink'
import WordList from './component/WordList'

export default defineComponent({
  name: 'SearchItem',
  components: { SampleLink, WordList },
  setup() {
    const catalogId = ref(history.state.catalogId)
    return {
      catalogId
    }
  }
})
</script>

<style lang="scss" scoped></style>
