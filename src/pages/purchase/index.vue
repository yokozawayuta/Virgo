<template>
  <div class="index">
    <div class="main-box item">
      <Condition
        currentTab="tracked-items"
        ref="conditionRef"
      />
      <PurchaseTable
        :params="params"
        ref="purchaseTable"
      />
    </div>
  </div>
</template>

<script>
import { defineComponent } from 'vue'
import Condition from 'src/components/pages/purchase/Condition.vue'
import PurchaseTable from 'src/components/pages/purchase/PurchaseTable.vue'

export default defineComponent({
  name: 'Index',
  components: {
    Condition,
    PurchaseTable
  },
  setup() {}
})
</script>

<style lang="scss" scoped>
</style>
