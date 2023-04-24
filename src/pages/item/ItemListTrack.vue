<template>
  ItemListTrac params.catalogId:{{ catalogId }}, params.type:{{ type }}
  <SampleLink />
  <WordList />
</template>

<script>
import { defineComponent, ref } from 'vue'
import SampleLink from './component/SampleLink'
import WordList from './component/WordList'

export default defineComponent({
  components: { SampleLink, WordList },
  setup() {
    const catalogId = ref(history.state.catalogId)
    const type = ref(history.state.type)
    return {
      catalogId,
      type
    }
  }
})
</script>

<style lang="scss" scoped></style>
