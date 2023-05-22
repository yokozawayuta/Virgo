<template>
  <Breadcrumb :catalogTitle="catalogTitle" />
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
  components: { SampleLink, WordList, Breadcrumb, Condition, ItemList },
  setup() {
    const catalogId = ref(history.state.catalogId)
    const catalogTitle = ref(history.state?.catalogTitle)
    return {
      catalogId,
      catalogTitle
    }
  }
})
</script>
<style scoped lang="scss"></style>
