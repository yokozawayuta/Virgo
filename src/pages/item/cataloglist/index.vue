<template>
  <Breadcrumb :filterKeyword="filterKeyword" />
  <Condition />
  <ResultTable ref="listRef" />
</template>

<script>
import { defineComponent, ref } from 'vue'
import Breadcrumb from '../component/Breadcrumb'
import Condition from './Condition'
import ResultTable from './Table'

export default defineComponent({
  name: 'ItemCatalogListIndex',
  components: {
    Breadcrumb,
    Condition,
    ResultTable
  },
  setup() {
    const filterKeyword = ref(history.state?.catalogName)
    return {
      filterKeyword
    }
  }
})
</script>

<style lang="scss" scoped></style>
