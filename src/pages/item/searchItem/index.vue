<template>
  SearchItem params.catalogId:{{ catalogId }}
  <Breadcrumb />
  <SampleLink />
  <WordList />
</template>

<script>
import { defineComponent, ref } from 'vue'
import SampleLink from '../component/SampleLink'
import WordList from '../component/WordList'
import Breadcrumb from '../component/Breadcrumb'

export default defineComponent({
  name: 'SearchItem',
  components: { SampleLink, WordList, Breadcrumb },
  setup() {
    const catalogId = ref(history.state.catalogId)
    return {
      catalogId
    }
  }
})
</script>

<style lang="scss" scoped></style>
