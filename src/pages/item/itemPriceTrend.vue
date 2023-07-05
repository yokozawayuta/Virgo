<template>
  <item-price-trend-bread-crumb :current-bread-crumb="currentBreadCrumb" />

  <item-price-trend-tab
    :selected-tab="selectedTab"
    :list-of-asin="listOfAsin.slice(0, 10)"
  >
    <div class="main-box">
      <Condition
        :listOfAsin="listOfAsin"
        :conditionState="conditionState"
        @get-result="getDailyResult"
      />
      <Result
        :isLoading="isLoading"
        :conditionState="conditionState"
        :resultState="resultState"
        :monthlyConditionState="monthlyConditionState"
        :showingType="showingType"
        @get-result-month="getMonthlyTrendSales"
        @get-result-sales="getSales"
        @download="download"
        @downloadMonth="downloadMonth"
      />
    </div>
  </item-price-trend-tab>
</template>
<script>
import { defineComponent, onMounted, reactive, ref } from 'vue'
import { useRoute } from 'vue-router'

import dayjs from 'dayjs'

import {
  getAmazonShopSales,
  getAsinGroupTrendSales,
  getItemsTrendPrice,
  getItemsTrendSales,
  getItemTrendDetail,
  getRelationAsins,
  ITEM_URL
} from 'src/api/item.js'
import { $t } from 'src/boot/i18n'
import { NDownLoad, arrayToString, getAddDate } from 'src/util'
import { getMonthsInRange } from 'src/util/date.js'

import ItemPriceTrendBreadCrumb from 'src/components/pages/item/breadCrumb/ItemPriceTrendBreadCrumb.vue'
import Condition from 'src/components/pages/item/itemPriceTrend/Condition.vue'
import Result from 'src/components/pages/item/itemPriceTrend/Result.vue'
import ItemPriceTrendTab from 'src/components/pages/item/tab/ItemPriceTrendTab.vue'

// FIXME: use shop,but current page is item
import { initDate } from 'src/pages/shop/commonJs/date'

export default defineComponent({
  components: {
    ItemPriceTrendBreadCrumb,
    ItemPriceTrendTab,
    Condition,
    Result
  },
  setup(props, { emit }) {
    const route = useRoute()

    const { dateStart, dateEnd } = initDate('amazon')
    const market = 'amazon'

    const listOfAsin = ref([])
    const selectedTab = ref('itemPriceTrend')
    const currentBreadCrumb = ref([])
    const isLoading = ref(true)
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
    console.log({ dateStart, dateEnd })

    const thisYear = new Date(dayjs(dateStart).format('YYYY-MM'))
    const lastYear = getAddDate(thisYear, 'year', -1)

    const monthlyConditionState = reactive({
      market,
      date_type: 'month',
      unique_item_code: uic,
      startDate: dayjs(lastYear).format('YYYY-MM'),
      endDate: dayjs(thisYear).format('YYYY-MM'),
      options: getMonthsInRange(lastYear, dateEnd)
    })

    const resultState = reactive({
      sales: [],
      prices: [],
      minPrices: [],
      monthly: [],
      categoryRanks: []
    })

    const getItemsAsin = async () => {
      const toDay = new Date()
      const last30Day = getAddDate(toDay, 'day', -30)
      const params = {
        unique_item_code: conditionState.unique_item_code,
        date_type: 'day',
        date_start: dayjs(last30Day).format('YYYY-MM-DD'),
        date_end: dayjs(toDay).format('YYYY-MM-DD')
      }
      isLoading.value = true

      const {
        data: { data }
      } = await getRelationAsins(params)

      listOfAsin.value = [...data.top10, ...data.top11_20, ...data.other].map(
        (list) => {
          return {
            unique_item_code: list.unique_item_code,
            asin: list.asin,
            item_url: list.item_url,
            sales: list.sales || 0
          }
        }
      )

      const uicList = listOfAsin.value
        .map((item) => item.unique_item_code)
        .slice(0, 20)
      const trendPriceParams = {
        market,
        unique_item_codes: uicList,
        date_start: conditionState.startDate,
        date_end: conditionState.endDate
      }
      const { data: res } = await getItemsTrendPrice(trendPriceParams)

      resultState.prices = res.data

      isLoading.value = false
    }

    const getItemDetail = async () => {
      isLoading.value = true
      const params = {
        market,
        unique_item_code: conditionState.unique_item_code,
        date_start: conditionState.startDate,
        date_end: conditionState.endDate,
        with_sales: 1 // amazonの場合は常に1で取得
      }

      const { data } = await getItemTrendDetail(params)
      const info = data.data.info

      isLoading.value = false
      showingType.value = conditionState.reportType

      currentBreadCrumb.value = [
        { linkName: info.item_title },
        { linkName: $t('$gotoItemDetail') }
      ]
    }

    const getTrendSales = async () => {
      isLoading.value = true
      const params = {
        market,
        unique_item_code: conditionState.unique_item_code,
        date_type: 'day',
        date_start: conditionState.startDate,
        date_end: conditionState.endDate,
        with_sales: 1 // amazonの場合は常に1で取得
      }

      const { data } = await getAsinGroupTrendSales(params)

      resultState.sales = data.data.trend

      isLoading.value = false
    }

    const getDailyResult = () => {
      showingType.value = conditionState.reportType
      return Promise.all([getItemsAsin(), getTrendSales()])
    }

    const getMonthlyTrendSales = async () => {
      isLoading.value = true
      const params = {
        market,
        unique_item_codes: [conditionState.unique_item_code],
        date_type: 'month',
        date_start: monthlyConditionState.startDate,
        date_end: monthlyConditionState.endDate
      }
      console.log({ params })
      const response = await getItemsTrendSales(params)
      const salesData = response.data.data.list[0].trend.map((value) => {
        return {
          date: value.date,
          sales: Math.round(value.sales / 1000),
          num: value.num
        }
      })
      resultState.monthly = salesData
      isLoading.value = false
    }

    const getSales = async () => {
      isLoading.value = true
      const params = {
        unique_item_code: conditionState.unique_item_code,
        sort_type: conditionState.sort_type,
        order_type: conditionState.order_type
      }
      const { data } = await getAmazonShopSales(params)

      resultState.seller = data.data
      isLoading.value = false
    }

    const download = async (option) => {
      const params = {
        market,
        unique_item_code: conditionState.unique_item_code,
        date_start: conditionState.startDate,
        date_end: conditionState.endDate,
        with_sales: 1, // amazonの場合は常に1で取得
        dl_type: option.type
      }
      NDownLoad(params, ITEM_URL.GETITEMTRENDDETAIL, option.type)
    }

    const downloadMonth = async (option) => {
      const params = {
        market,
        unique_item_codes: [conditionState.unique_item_code],
        date_type: 'month',
        date_start: monthlyConditionState.startDate,
        date_end: monthlyConditionState.endDate,
        dl_type: option
      }
      NDownLoad(params, ITEM_URL.GETITEMSTRENDSALES, option)
    }

    onMounted(() => {
      Promise.all([
        getItemDetail(),
        getDailyResult(),
        getMonthlyTrendSales(),
        getSales()
      ]).finally(() => {
        isLoading.value = false
      })
    })
    return {
      conditionState,
      currentBreadCrumb,
      download,
      downloadMonth,
      getDailyResult,
      getItemDetail,
      getMonthlyTrendSales,
      getSales,
      isLoading,
      listOfAsin,
      monthlyConditionState,
      resultState,
      selectedTab,
      showingType
    }
  }
})
</script>
