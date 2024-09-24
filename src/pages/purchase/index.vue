<template>
  <div class="index">
    <div class="main-box item">
      <Condition
        currentTab="tracked-items"
        @search = "search"
        ref="conditionRef"
      />
      <PurchaseTable
        @getRequestParams = "getRequestParams"
        ref="purchaseTable"
      />
    </div>
  </div>
</template>

<script>
import { defineComponent, ref } from 'vue'

import Condition from 'src/components/pages/purchase/Condition.vue'
import PurchaseTable from 'src/components/pages/purchase/PurchaseTable.vue'

export default defineComponent({
  name: 'Index',
  components: {
    Condition,
    PurchaseTable
  },
  setup() {
    const conditionRef=ref(null)
    const getRequestParams = ()=> {
      debugger
      return conditionRef.value ?
      conditionRef.value.getParams() :
       {}
    }

    const purchaseTable = ref(null)
    const search = async (data) => {
      purchaseTable.value.fetchItemData(data)
    }

    return {
      conditionRef,
      purchaseTable,
      getRequestParams,
      search,
    }
  }
})
</script>

<style lang="scss" scoped>
</style>
