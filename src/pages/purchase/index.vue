<template>
  <div class="index">
    <BannerLayout>
      <div class="stat-breadCrumb">
        <span>{{ $t('$allMalls') }}</span>
        <span class="split">&gt;</span>
        <span>{{ $t('$layouts_purchase') }}</span>
      </div>
    </BannerLayout>

    <div class="index__wrapper">
      <Condition
        currentTab="tracked-items"
        @search="search"
        ref="conditionRef"
      />
      <PurchaseTable @getRequestParams="getRequestParams" ref="purchaseTable" />
    </div>
  </div>
</template>

<script>
import { defineComponent, ref } from 'vue'

import Condition from 'src/components/pages/purchase/Condition.vue'
import PurchaseTable from 'src/components/pages/purchase/PurchaseTable.vue'

import BannerLayout from '@/layouts/BannerLayout.vue'

export default defineComponent({
  name: 'Index',
  components: {
    Condition,
    PurchaseTable,
    BannerLayout
  },
  setup() {
    const conditionRef = ref(null)
    const getRequestParams = (obj) => {
      obj.callback(conditionRef.value.getParams())
    }

    const purchaseTable = ref(null)
    const search = async (data) => {
      purchaseTable.value.fetchItemData(data)
    }

    return {
      conditionRef,
      purchaseTable,
      getRequestParams,
      search
    }
  }
})
</script>

<style lang="scss" scoped>
.index {
  .stat-breadCrumb {
    margin-bottom: 5px;
    margin-top: 5px;
  }

  &__wrapper {
    background: #fff;
    box-shadow: 0 2px 3px #00000026;
    margin-bottom: 40px;
    padding: 20px;
  }
}
</style>
