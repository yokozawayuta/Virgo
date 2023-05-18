<template>
  <!-- <span>
    SearchItem params.catalogId:{{ catalogId }}
    <br />
    SearchItem params.catalogName:{{ catalogName }}
  </span> -->
  <Breadcrumb :catalogId="catalogId" :catalogName="catalogName" />
  <Condition />
  <ResultTable />
  <!-- <SampleLink /> -->
  <!-- <WordList /> -->
</template>

<script>
import { defineComponent, ref, provide, reactive, toRefs, watch } from 'vue'
import Breadcrumb from '../component/Breadcrumb'
import Condition from './Condition'
import ResultTable from './Table'

export default defineComponent({
  name: 'SearchItem',
  components: {
    // SampleLink,
    // WordList,
    Breadcrumb,
    Condition,
    ResultTable
  },
  setup() {
    const paramRef = ref({})
    provide('searchParams', paramRef)
    const state = reactive({
      catalogId: history.state.catalogId ? history.state.catalogId : 0,
      catalogName: history.state.catalogName ? history.state.catalogName : 'ALL'
    })
    watch(
      () => paramRef.value,
      (newVal) => {
        if (newVal) {
          console.log('testIndexProvideWatch')
        }
      }
    )
    return {
      ...toRefs(state)
    }
  }
})
</script>

<style lang="scss" scoped></style>
