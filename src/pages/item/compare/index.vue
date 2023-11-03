<template>
  <ItemBreadcrumbOld v-if="!isShop" />
  <div class="main-box item">
    <AmazonChart v-if="market == 'amazon'" :uniqueItemCodes="uniqueItemCodes" />
    <Sales
      :loading="loading"
      @download="handleDownload"
      @emitSearch="fetchMonthlyData"
    />
    <Ranking
      :uniqueItemCodes="uniqueItemCodes"
      :loading="loading2"
      @emitSearch="fetchDailyData"
    />
    <ItemCompareResultTable
      ref="tableRef"
      @download="handleDownload"
      @validate="validate"
    />
  </div>
</template>
<script>
import {
  defineComponent,
  reactive,
  toRefs,
  ref,
  provide,
  watch,
  nextTick,
  onMounted
} from 'vue'
import { useRoute } from 'vue-router'

import {
  getItemsTrendAdCount,
  getItemsTrendRank,
  getItemsTrendSales,
  RESPONSE_CODE_SUCCESS
} from 'src/api/item.js'
import { $t } from 'src/boot/i18n'
import { downloadCsv, downloadExcel } from 'src/util'

import { ItemBreadcrumbOld } from 'src/components/pages/item/'
import AmazonChart from 'src/components/pages/item/compare/Amazon.vue'
import Ranking from 'src/components/pages/item/compare/Ranking.vue'
import Sales from 'src/components/pages/item/compare/Sales.vue'
import ItemCompareResultTable from 'src/components/pages/item/compare/partials/ItemCompareResultTable.vue'

export default defineComponent({
  name: 'ItemCompareIndex',
  components: {
    ItemBreadcrumbOld,
    Sales,
    Ranking,
    AmazonChart,
    ItemCompareResultTable
  },
  provides: ['dateStart', 'dateEnd', 'monthlySalesResult', 'trendRankResult'],
  setup(_, { emit }) {
    const route = useRoute()

    const getUniqueItemCodes = () => {
      let uic = []
      const fastMarket = route.query?.Cpage || 'rakuten'
      const itemData = localStorage.getItem(fastMarket + 'CompareItems')
        ? JSON.parse(localStorage.getItem(fastMarket + 'CompareItems'))
        : []
      uic = itemData.map((item) => {
        return item.unique_item_code
      })
      return uic
    }
    const state = reactive({
      market: route.query?.Cpage || 'rakuten',
      uniqueItemCodes: getUniqueItemCodes(),
      loading: false,
      loading2: false,
      isShop: route.path.indexOf('/shop/') > -1,
      passValidate: true,
      modified: [],
      tableRef: null
    })

    const dateStartRef = ref('')
    provide('dateStart', dateStartRef)
    const dateEndRef = ref('')
    provide('dateEnd', dateEndRef)

    const checkedUniqueItemCodesRef = ref([])
    provide('checkedUniqueItemCodes', checkedUniqueItemCodesRef)

    const dayStartRef = ref('')
    provide('dayStart', dayStartRef)
    const dayEndRef = ref('')
    provide('dayEnd', dayEndRef)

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

    const trendRankResultRef = ref('')
    provide('trendRankResult', trendRankResultRef)
    const fetchDailyData = (flag) => {
      if (!dayStartRef.value) {
        return
      }
      state.loading2 = true
      if (state.result) {
        state.result.value = null
      }

      let uic = []
      const itemData = localStorage.getItem(state.market + 'CompareItems')
        ? JSON.parse(localStorage.getItem(state.market + 'CompareItems'))
        : []

      uic = itemData.map((item) => {
        return item.unique_item_code
      })
      uic = state.modified?.length > 0 ? state.modified : uic

      const params = {
        market: state.market,
        unique_item_codes: uic,
        date_type: 'day',
        date_start: dayStartRef.value, // do not enter "dateStartRef"
        date_end: dayEndRef.value // do not enter "dateEndRef"
      }
      if (state.market !== 'amazon') {
        getItemsTrendRank(params)
          .then((res) => {
            if (res.data.code === RESPONSE_CODE_SUCCESS) {
              state.chartKey++
              const arr = res.data.data
              getItemsTrendAdCount(params).then((resp) => {
                if (resp.data.code === RESPONSE_CODE_SUCCESS) {
                  arr.list.forEach((item, index) => {
                    item.ad_count = resp.data.data.list[index].ad_count
                  })
                  trendRankResultRef.value = arr
                }
              })
            }
          })
          .finally(() => {
            if (flag) {
              if (state.modified.length === 0) {
                if (state.market === 'amazon') {
                  state.tableRef.checkAllCheckbox()
                } else {
                  state.tableRef.checkFiveCheckbox()
                }
              }
            }
            state.loading2 = false
          })
      }
    }

    const monthlySalesResultRef = ref('')
    provide('monthlySalesResult', monthlySalesResultRef)
    const fetchMonthlyData = () => {
      if (!state.passValidate) {
        return
      }
      let uic = []
      const itemData = localStorage.getItem(state.market + 'CompareItems')
        ? JSON.parse(localStorage.getItem(state.market + 'CompareItems'))
        : []
      uic = itemData.map((item) => {
        return item.unique_item_code
      })
      if (!dayStartRef.value || !dayEndRef.value || !uic) {
        return
      }

      const params = {
        market: state.market,
        unique_item_codes: uic,
        date_type: 'month',
        date_start: dateStartRef.value,
        date_end: dateEndRef.value
      }
      state.loading = true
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

    // watch(
    //   () => dayStartRef.value,
    //   () => {
    //     if (dayStartRef.value) {
    //       fetchDailyData()
    //     }
    //   }
    // )
    watch(
      () => checkedUniqueItemCodesRef.value,
      () => {
        state.modified = checkedUniqueItemCodesRef.value
      }
    )

    onMounted(() => {
      if (route.query.Cpage === 'amazon') {
        document.title = $t('$asinAnalysis') + '- Nint'
      }
    })

    return {
      validate,
      handleDownload,
      fetchDailyData,
      fetchMonthlyData,
      ...toRefs(state)
    }
  }
})
</script>
<style scoped lang="scss">
.main-box {
  background: #fff;
  border: 1px solid transparent;
  box-shadow: 0 2px 3px rgb(0 0 0 / 15%);
  margin-bottom: 40px;
  padding: 20px;
}
</style>
