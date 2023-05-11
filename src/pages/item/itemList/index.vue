<template>
  <Breadcrumb :catalogTitle="catalogTitle" :filterKeyword="filterKeyword" />
  <div class="b-flex">
    <div class="tab2 active2">
      <span @click="switchTab">
        <q-icon name="fas fa-cubes"></q-icon>
        商品一覧
      </span>
    </div>
  </div>
  <div class="main-box">
    <Condition />
    <ResultTable />
  </div>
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
    const filterKeyword = ref(history.state?.catalogName)
    return {
      catalogId,
      catalogTitle,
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
