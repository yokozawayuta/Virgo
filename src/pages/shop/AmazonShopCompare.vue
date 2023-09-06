<template>
  <Sales
    :loading="loading"
    @download="handleDownload"
    @emitSearch="fetchMonthlyData"
  />
  <ItemCompareResultTable
    @download="handleDownload"
    @emitSearch="fetchDailyData"
    @validate="validate"
    :loading="loading"
    :isShop="true"
  />
</template>
<script>
import { reactive, provide, ref, toRefs, nextTick } from 'vue'

import { RESPONSE_CODE_SUCCESS, getItemsTrendSales } from 'src/api/item.js'

import Sales from 'src/components/pages/item/compare/Sales.vue'
import ItemCompareResultTable from 'src/components/pages/item/compare/partials/ItemCompareResultTable.vue'

export default {
  components: { Sales, ItemCompareResultTable },
  setup() {
    const state = reactive({
      passValidate: true,
      tableName: '',
      tableData: '',
      loading: true
    })
    const dateStartRef = ref('')
    provide('dateStart', dateStartRef)
    const dateEndRef = ref('')
    provide('dateEnd', dateEndRef)
    const monthlySalesResultRef = ref('')
    provide('monthlySalesResult', monthlySalesResultRef)
    const fetchMonthlyData = () => {
      state.loading = true
      if (!state.passValidate) {
        return
      }
      let uic = []
      const itemData = JSON.parse(
        localStorage.getItem('amazonShopCompareItems')
      )
      uic = itemData.map((item) => {
        return item.unique_item_code
      })
      if (!dateStartRef.value || !dateStartRef.value || !uic) {
        return
      }

      const params = {
        market: 'amazon',
        unique_item_codes: uic,
        date_type: 'month',
        date_start: dateStartRef.value,
        date_end: dateEndRef.value,
        is_product: 0
      }
      if (monthlySalesResultRef.value) {
        monthlySalesResultRef.value = null
      }
      getItemsTrendSales(params)
        .then((res) => {
          if (res.data.code === RESPONSE_CODE_SUCCESS) {
            state.chartKey++
            monthlySalesResultRef.value = res.data.data
          }
        })
        .finally(() => {
          state.loading = false
        })
    }
    const validate = () => {
      nextTick(() => {
        state.passValidate = true
        if (dateStartRef.value && dateEndRef.value) {
          const date1 = new Date(dateStartRef.value)
          const date2 = new Date(dateEndRef.value)
          if (Date.parse(date1) > Date.parse(date2)) {
            state.passValidate = false
          }
        }
      })
    }
    return {
      validate,
      fetchMonthlyData,
      ...toRefs(state)
    }
  }
}
</script>
