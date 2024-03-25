<template>
  <Calculation
    market="amazon"
    :syncLocal="true"
    @change="fetchMonthlyData"
    classType="save-to-local-type"
  ></Calculation>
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
import { downloadCsv, downloadExcel } from 'src/util'

import Calculation from 'src/components/Calculation'
import Sales from 'src/components/pages/item/compare/Sales.vue'
import ItemCompareResultTable from 'src/components/pages/item/compare/partials/ItemCompareResultTable.vue'
export default {
  components: { Sales, ItemCompareResultTable, Calculation },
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

    const getDownloadData = () => {
      const dateSalesArray = monthlySalesResultRef.value.dates.map(
        (element) => {
          return `${element.replace('-', '')}売上指数`
        }
      )
      const dateNumberArray = monthlySalesResultRef.value.dates.map(
        (element) => {
          return `${element.replace('-', '')}販売個数（個）`
        }
      )
      const header = [
        '商品名',
        'ショップ名',
        'url',
        '画像url',
        ...dateSalesArray,
        ...dateNumberArray
      ]
      const contentData = monthlySalesResultRef.value.list.map((element) => {
        const salesArray = element.trend.map((salesElement) => {
          return Math.round(salesElement.sales / 1000)
        })
        const numArray = element.trend.map((numElement) => {
          return numElement.num
        })
        return [
          element.info.item_title,
          element.info.shop_title,
          element.info.item_url,
          element.info.item_image,
          ...salesArray,
          ...numArray
        ]
      })
      return [header, ...contentData]
    }

    const handleDownload = (type) => {
      const downloadData = getDownloadData()
      if (type === 'csv') {
        downloadCsv(downloadData)
      } else {
        downloadExcel(downloadData)
      }
    }
    return {
      validate,
      fetchMonthlyData,
      ...toRefs(state),
      handleDownload
    }
  }
}
</script>
