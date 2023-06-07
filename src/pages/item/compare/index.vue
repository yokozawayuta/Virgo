<template>
  SearchItem params.UniqueItemCodes: {{ uniqueItemCodes }}
  <Breadcrumb :catalogId="catalogId" :catalogName="catalogName" />
</template>
<script>
import { defineComponent, reactive, toRefs } from 'vue'
import Breadcrumb from 'src/components/pages/item/ItemBreadcrumbOld'

export default defineComponent({
  name: 'ItemCompareIndex',
  components: { Breadcrumb },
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
<style scoped lang="scss"></style>
