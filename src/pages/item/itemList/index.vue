<template>
  <Breadcrumb :catalogTitle="catalogTitle" :catalogName="catalogName" />
  <Condition />
  <ResultTable />
</template>

<script>
import { defineComponent, ref } from 'vue'
import Breadcrumb from '../component/Breadcrumb'
import Condition from './Condition'
import ResultTable from './Table'

export default defineComponent({
  components: {
    Breadcrumb,
    Condition,
    ResultTable
  },
  setup() {
    const catalogId = ref(history.state.catalogId)
    const catalogTitle = ref(history.state?.catalogTitle)
    const catalogName = ref(history.state?.catalogName)
    return {
      catalogId,
      catalogTitle,
      catalogName
    }
  }
})
</script>

<style lang="scss" scoped></style>
