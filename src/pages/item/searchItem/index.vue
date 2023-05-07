<template>
  SearchItem params.catalogId:{{ catalogId }}
  <Breadcrumb />
  <Condition />
  <ItemList />
  <SampleLink />
  <WordList />
</template>

<script>
import { defineComponent, ref } from 'vue'
import SampleLink from '../component/SampleLink'
import WordList from '../component/WordList'
import Breadcrumb from '../component/Breadcrumb'
import Condition from './Condition'
import ItemList from './ItemList'

export default defineComponent({
  name: 'SearchItem',
  components: { SampleLink, WordList, Breadcrumb, Condition, ItemList },
  setup() {
    const catalogId = ref(history.state.catalogId)
    return {
      catalogId
    }
  }
})
</script>

<style lang="scss" scoped></style>
