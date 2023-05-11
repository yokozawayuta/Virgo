<template>
  <Breadcrumb :catalogName="catalogName" />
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
    const catalogName = ref(history.state?.catalogName)
    return {
      catalogName
    }
  }
})
</script>

<style lang="scss" scoped></style>
