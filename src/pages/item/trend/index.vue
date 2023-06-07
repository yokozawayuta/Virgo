<template>
  <Breadcrumb :catalogTitle="catalogTitle" />
  <Condition />
  <ItemList />
</template>
<script>
import { defineComponent, ref } from 'vue'
import Breadcrumb from 'src/components/pages/item/ItemBreadcrumbOld'
import Condition from './Condition'
import ItemList from './ItemList'
export default defineComponent({
  components: { Breadcrumb, Condition, ItemList },
  setup() {
    const catalogId = ref(history.state.catalogId)
    const catalogTitle = ref(history.state?.catalogTitle)
    return {
      catalogId,
      catalogTitle
    }
  }
})
</script>
<style scoped lang="scss"></style>
