<template>
  SearchItem params.catalogId:{{ catalogId }} SearchItem params.catalogName:{{
    catalogName
  }}
  <Breadcrumb :catalogId="catalogId" :catalogName="catalogName" />
</template>
<script>
import { defineComponent, reactive, toRefs } from 'vue'
import Breadcrumb from '../component/Breadcrumb'

export default defineComponent({
  name: 'ItemCompareIndex',
  components: { Breadcrumb },
  setup() {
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
<style scoped lang="scss"></style>
