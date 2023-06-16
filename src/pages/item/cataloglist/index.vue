<template>
  <div class="item">
    <Breadcrumb :filterKeyword="filterKeyword" />
    <div class="main-box item">
      <Condition icon="fas fa-sliders-h" />
      <ResultTable ref="listRef" />
    </div>
  </div>
</template>

<script>
import { defineComponent, ref, provide } from 'vue'

import Breadcrumb from 'src/components/pages/item/ItemBreadcrumbOld'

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
    const showDialogRef = ref(false)
    provide('showDialog', showDialogRef)
    const refreshRef = ref(false)
    provide('refresh', refreshRef)
    const filterKeyword = ref(history.state?.catalogName)
    return {
      filterKeyword
    }
  }
})
</script>

<style lang="scss" scoped>
.main-box {
  background: #fff;
  border: 1px solid transparent;
  box-shadow: 0 2px 3px rgb(0 0 0 / 15%);
  padding: 0 20px 20px;
}
</style>
