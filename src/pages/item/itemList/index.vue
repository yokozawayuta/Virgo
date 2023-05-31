<template>
  <Breadcrumb :catalogTitle="catalogTitle" :filterKeyword="filterKeywordRef" />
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
    <ResultTable :filterKeywordRef="filterKeywordRef" />
  </div>
</template>

<script>
import { defineComponent, ref, provide, watch, onMounted } from 'vue'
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
    const showDialogRef = ref(false)
    provide('showDialog', showDialogRef)
    const showDialog2Ref = ref(false)
    provide('showDialog2', showDialog2Ref)
    const showDialog3Ref = ref(false)
    provide('showDialog3', showDialog3Ref)
    const compareItemsRef = ref([])
    provide('compareItems', compareItemsRef)
    const refreshRef = ref(false)
    provide('refresh', refreshRef)
    const catalogId = ref(history.state.catalogId)
    const catalogTitle = ref(history.state?.catalogTitle)
    const filterKeywordRef = ref(history.state?.catalogName)
    watch(
      () => compareItemsRef.value.length,
      (newVal) => {
        localStorage.setItem('items', JSON.stringify(compareItemsRef.value))
      }
    )
    onMounted(() => {
      const status = JSON.parse(localStorage.getItem('items'))
      // console.log(status)
      if (status.length > 0) {
        compareItemsRef.value = status
      }
    })
    return {
      catalogId,
      catalogTitle,
      filterKeywordRef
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
