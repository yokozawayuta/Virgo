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
import { defineComponent, reactive, toRefs } from 'vue'
// import { useRouter } from 'vue-router'
// import SampleLink from '../component/SampleLink'
// import WordList from '../component/WordList'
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
    // const route = useRouter()
    // const catalogId = ref(history.state.catalogId)
    // const catalogName = ref(history.state.catalogName)
    const state = reactive({
      catalogId: history.state.catalogId ? history.state.catalogId : 0,
      catalogName: history.state.catalogName ? history.state.catalogName : 'ALL'
    })
    return {
      ...toRefs(state)
    }
  }
})
</script>

<style lang="scss" scoped></style>
