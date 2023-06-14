<template>
  <Breadcrumb />
  <Sales :uniqueItemCodes="uniqueItemCodes" />
  <Ranking />
  <ResultTable />
</template>
<script>
import { defineComponent, reactive, toRefs } from 'vue'

import Breadcrumb from 'src/components/pages/item/ItemBreadcrumbOld'

import Ranking from 'src/pages/item/compare/Ranking.vue'
import ResultTable from 'src/pages/item/compare/ResultTable.vue'
import Sales from 'src/pages/item/compare/Sales.vue'

export default defineComponent({
  name: 'ItemCompareIndex',
  components: { Breadcrumb, Sales, Ranking, ResultTable },
  setup(prop, { emit }) {
    const state = reactive({
      uniqueItemCodes: history.state.uniqueItemCodes
    })
    return {
      ...toRefs(state)
    }
  }
})
</script>
