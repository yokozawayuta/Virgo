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
    const getRequestParams = (obj)=> {
      obj.callback (conditionRef.value.getParams())
    }

    const purchaseTable = ref(null)
    const search = async (data) => {
      console.log('search',purchaseTable.value.fetchItemData(data))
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
