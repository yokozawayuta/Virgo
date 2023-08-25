<template>
  <div>
    <ItemPriceTrendBreadCrumb :current-bread-crumb="currentBreadCrumb" />

    <ItemPriceTrendTab :selectedTab="selectedTab" :listOfAsin="top10Asin">
      <div class="main-box item">
        <Condition
          :isLoadingAsinContent="isLoadingAsinContent"
          :top10Asin="top10Asin"
          :listOfAsin="listOfAsin"
          :conditionState="conditionState"
          @get-result="getDailyResult"
        />
        <Result
          :isLoadingDailySales="isLoadingDailySales"
          :isLoadingPriceTransition="isLoadingPriceTransition"
          :isLoadingMonthlySales="isLoadingMonthlySales"
          :conditionState="conditionState"
          :resultState="resultState"
          :monthlyConditionState="monthlyConditionState"
          :showingType="showingType"
          @get-result-month="getMonthlyTrendSales"
          @download="download"
          @downloadMonth="downloadMonth"
        />
      </div>
    </ItemPriceTrendTab>
  </div>
</template>
<script>
import {
  defineComponent,
  onMounted,
  reactive,
  ref,
  provide,
  computed
} from 'vue'
import { useRoute } from 'vue-router'

import dayjs from 'dayjs'

import {
  getAsinGroupTrendSales,
  getItemsTrendPrice,
  getItemTrendDetail,
  getRelationAsins
} from 'src/api/item.js'
import { $t } from 'src/boot/i18n'
import store from 'src/store/index.js'
import { arrayToString, getAddDate, downloadCsv, downloadExcel } from 'src/util'
import { getMonthsInRange } from 'src/util/date.js'

import ItemPriceTrendBreadCrumb from 'src/components/pages/item/breadCrumb/ItemPriceTrendBreadCrumb.vue'
import Condition from 'src/components/pages/item/itemPriceTrend/Condition.vue'
import Result from 'src/components/pages/item/itemPriceTrend/Result.vue'
import ItemPriceTrendTab from 'src/components/pages/item/tab/ItemPriceTrendTab.vue'

import { initDate } from 'src/pages/shop/commonJs/date'

export default defineComponent({
  components: {
    ItemPriceTrendBreadCrumb,
    ItemPriceTrendTab,
    Condition,
    Result
  },
  provides: ['trendSalesApiGetDone'],
  setup(props, { emit }) {
    const route = useRoute()

    const { dateStart, dateEnd } = initDate('amazon')
    const market = 'amazon'

    const listOfAsin = ref([])
    const top10Asin = ref([])
    const selectedTab = ref('itemPriceTrend')
    const currentBreadCrumb = ref([])
    const isLoadingAsinContent = ref(false)
    const isLoadingDailySales = ref(false)
    const isLoadingPriceTransition = ref(false)
    const isLoadingMonthlySales = ref(false)
    const showingType = ref(1)

    const uic = decodeURIComponent(
      arrayToString(route.query?.unique_item_code) || ''
    )

    const conditionState = reactive({
      market,
      date_type: 'day',
      reportType: 1,
      unique_item_code: uic,
      startDate: dateStart,
      endDate: dateEnd,
      sort_type: 'last_30_sales',
      order_type: 'desc'
    })

    const thisYearDateEnd = new Date(dayjs(dateEnd).format('YYYY-MM'))
    const toDay = new Date()

    const OtherPeriod = computed(() =>
      store.getters['example/getAllAuthPro']('OtherPeriod')
    )
    const lastMaxMonth = () => {
      if (OtherPeriod.value) {
        return 13
      } else {
        return 5
      }
    }
    const lastMaxDay = () => {
      if (OtherPeriod.value) {
        return 420
      } else {
        return 150
      }
    }
    const last420Day = getAddDate(toDay, 'day', -lastMaxDay())

    const last14Month = new Date()
    last14Month.setMonth(last14Month.getMonth() - lastMaxMonth())

    const monthlyConditionState = reactive({
      market,
      date_type: 'month',
      unique_item_code: uic,
      startDate: dayjs(last14Month).format('YYYY-MM'),
      endDate: dayjs(thisYearDateEnd).format('YYYY-MM'),
      options: getMonthsInRange(last14Month, dateEnd)
    })

    const resultState = reactive({
      sales: [],
      prices: [],
      monthly: [],
      seller: {}
    })

    const getItemsAsin = async () => {
      isLoadingAsinContent.value = true
      isLoadingPriceTransition.value = true
      const params = {
        unique_item_code: conditionState.unique_item_code,
        date_type: 'day',
        date_start: dayjs(last420Day).format('YYYY-MM-DD'),
        date_end: dayjs(toDay).format('YYYY-MM-DD')
      }
      const {
        data: { data }
      } = await getRelationAsins(params)
      isLoadingAsinContent.value = false

      if (data?.top10?.length === 0) {
        return
      }

      const normalizeAsinList = (list) => {
        return {
          unique_item_code: list.unique_item_code,
          asin: list.asin,
          item_url: list.item_url,
          sales: list.sales || 0
        }
      }

      listOfAsin.value = [...data.top10, ...data.top11_20, ...data.other].map(
        normalizeAsinList
      )
      top10Asin.value = data.top10.map(normalizeAsinList)

      const uicList = [...data.top10, ...data.top11_20].map(
        (item) => item.unique_item_code
      )

      const trendPriceParams = {
        market,
        unique_item_codes: uicList,
        date_start: conditionState.startDate,
        date_end: conditionState.endDate
      }

      const { data: res } = await getItemsTrendPrice(trendPriceParams)
      resultState.prices = res.data
      isLoadingPriceTransition.value = false
    }

    const getItemDetail = async () => {
      if (history.state?.item_title) {
        currentBreadCrumb.value = [
          { linkName: history.state.item_title },
          { linkName: $t('$gotoItemDetail') }
        ]
      } else {
        const params = {
          market,
          unique_item_code: conditionState.unique_item_code,
          date_start: conditionState.startDate,
          date_end: conditionState.endDate,
          with_sales: 1 // In case of amazon -> always 1
        }

        const { data } = await getItemTrendDetail(params)
        const info = data.data.info

        showingType.value = conditionState.reportType

        currentBreadCrumb.value = [
          { linkName: info.item_title },
          { linkName: $t('$gotoItemDetail') }
        ]
      }
      console.log(currentBreadCrumb.value)
    }

    const trendSalesApiGetDoneRef = ref([])
    provide('trendSalesApiGetDone', trendSalesApiGetDoneRef)
    const getTrendSales = async () => {
      isLoadingDailySales.value = true
      const params = {
        market,
        unique_item_code: conditionState.unique_item_code,
        date_type: 'day',
        date_start: conditionState.startDate,
        date_end: conditionState.endDate,
        with_sales: 1 // In case of amazon -> always 1
      }

      const { data } = await getAsinGroupTrendSales(params)

      resultState.sales = data.data.trend
      trendSalesApiGetDoneRef.value = resultState.sales
      isLoadingDailySales.value = false
    }

    const getDailyResult = async () => {
      showingType.value = conditionState.reportType
      isLoadingMonthlySales.value = true

      await Promise.all([getItemsAsin(), getTrendSales()])
      isLoadingMonthlySales.value = false
    }

    const getMonthlyTrendSales = async () => {
      isLoadingMonthlySales.value = true
      const params = {
        unique_item_code: conditionState.unique_item_code,
        date_type: 'month',
        date_start: monthlyConditionState.startDate,
        date_end: monthlyConditionState.endDate
      }
      const { data } = await getAsinGroupTrendSales(params)
      const salesData = data.data.trend.map((value) => {
        return {
          date: value.date,
          sales: Math.round(value.sales / 1000),
          num: value.num
        }
      })
      resultState.monthly = salesData
      isLoadingMonthlySales.value = false
    }

    const download = (option) => {
      let outputData
      if (option.isPrice) {
        outputData = dailyPriceData()
      } else {
        outputData = dailySalesData()
      }
      if (option.type === 'csv') {
        downloadCsv(outputData)
      } else {
        downloadExcel(outputData)
      }
    }

    const dailySalesData = () => {
      const header = ['日時', '売上指数']
      const content = resultState.sales.map((element) => {
        return [element.date, Number(element.sales)]
      })
      return [header, ...content]
    }

    const dailyPriceData = () => {
      const asins = resultState.prices.list.map((element) => {
        return element.asin
      })
      const header = ['日時', ...asins]
      const content = resultState.prices.dates.map((element) => {
        return [element]
      })
      resultState.prices.list.forEach((element, index) => {
        element.price.forEach((priceElement, priceIndex) => {
          content[priceIndex].push(priceElement.value)
        })
      })
      return [header, ...content]
    }

    const monthlyData = () => {
      const header = ['日時', '売上指数（千円）']
      const content = resultState.monthly.map((element) => {
        return [element.date, element.sales]
      })
      return [header, ...content]
    }

    const downloadMonth = async (option) => {
      const outputData = monthlyData()
      if (option === 'csv') {
        downloadCsv(outputData)
      } else {
        downloadExcel(outputData)
      }
    }

    onMounted(() => {
      getItemDetail()
      getDailyResult()
      getMonthlyTrendSales()
    })

    return {
      isLoadingDailySales,
      isLoadingPriceTransition,
      isLoadingMonthlySales,
      isLoadingAsinContent,
      conditionState,
      currentBreadCrumb,
      download,
      downloadMonth,
      getDailyResult,
      getMonthlyTrendSales,
      listOfAsin,
      top10Asin,
      monthlyConditionState,
      resultState,
      selectedTab,
      showingType
    }
  }
})
</script>
