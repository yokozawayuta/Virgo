<template>
  <Breadcrumb :filterKeyword="filterKeyword" />
  <div class="main-box">
    <Condition icon="fas fa-sliders-h" />
    <ResultTable ref="listRef" />
  </div>
</template>

<script>
import { defineComponent, ref, provide, watch } from 'vue'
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
    const showDialogRef = ref(false)
    provide('showDialog', showDialogRef)
    const refreshRef = ref(false)
    provide('refresh', refreshRef)
    const filterKeyword = ref(history.state?.catalogName)
    watch(
      () => showDialogRef,
      () => {
        console.log(showDialogRef)
      }
    )
    return {
      filterKeyword
    }
  }
})
</script>

<style lang="scss" scoped>
.main-box {
  border: 1px solid transparent;
  padding: 0 20px 20px;
  background: white;
  box-shadow: 0 2px 3px rgb(0 0 0 / 15%);
}
</style>
