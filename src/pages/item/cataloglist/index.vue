<template>
  <Breadcrumb />
  <Condition />
  <ResultTable ref="listRef" />
</template>

<script>
import { defineComponent } from 'vue'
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
  props: {
    result: {
      default() {
        return []
      }
    },
    categoryColumns: {}
  },
  emits: [],
  setup(props, { emit }) {
    return {}
  }
})
</script>

<style lang="scss" scoped></style>
