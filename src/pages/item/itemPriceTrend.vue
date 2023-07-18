<template>
  <div v-loading="isLoadingAll">
    <ItemPriceTrendBreadCrumb :current-bread-crumb="currentBreadCrumb" />

    <ItemPriceTrendTab :selectedTab="selectedTab" :listOfAsin="top10Asin">
      <div class="main-box">
        <Condition
          :top10Asin="top10Asin"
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
          @downloadSeller="downloadSeller"
        />
      </div>
    </ItemPriceTrendTab>
  </div>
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
    const top10Asin = ref([])
    const isLoadingAll = ref(false)
    const selectedTab = ref('itemPriceTrend')
    const currentBreadCrumb = ref([])
    const isLoading = ref(false)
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

    const thisYear = new Date(dayjs(dateStart).format('YYYY-MM'))
    const thisYearDateEnd = new Date(dayjs(dateEnd).format('YYYY-MM'))
    const lastYear = getAddDate(thisYear, 'year', -1)
    const toDay = new Date()
    const last30Day = getAddDate(toDay, 'day', -30)

    const monthlyConditionState = reactive({
      market,
      date_type: 'month',
      unique_item_code: uic,
      startDate: dayjs(lastYear).format('YYYY-MM'),
      endDate: dayjs(thisYearDateEnd).format('YYYY-MM'),
      options: getMonthsInRange(lastYear, dateEnd)
    })

    const resultState = reactive({
      sales: [],
      prices: [],
      monthly: [],
      seller: {}
    })

    const getItemsAsin = async () => {
      const params = {
        unique_item_code: conditionState.unique_item_code,
        date_type: 'day',
        date_start: dayjs(last30Day).format('YYYY-MM-DD'),
        date_end: dayjs(toDay).format('YYYY-MM-DD')
      }

      const {
        data: { data }
      } = await getRelationAsins(params)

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
    }

    const getItemDetail = async () => {
      const params = {
        market,
        unique_item_code: conditionState.unique_item_code,
        date_start: conditionState.startDate,
        date_end: conditionState.endDate,
        with_sales: 1 // amazonの場合は常に1で取得
      }

      const { data } = await getItemTrendDetail(params)
      const info = data.data.info

      showingType.value = conditionState.reportType

      currentBreadCrumb.value = [
        { linkName: info.item_title },
        { linkName: $t('$gotoItemDetail') }
      ]
    }

    const getTrendSales = async () => {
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
    }

    const getDailyResult = async () => {
      showingType.value = conditionState.reportType
      isLoading.value = true

      await Promise.all([getItemsAsin(), getTrendSales()])
      isLoading.value = false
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

      const { data } = await getItemsTrendSales(params)
      const salesData = data.data.list[0].trend.map((value) => {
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

    const downloadSeller = async (option) => {
      const params = {
        unique_item_code: conditionState.unique_item_code,
        sort_type: conditionState.sort_type,
        order_type: conditionState.order_type,
        dl_type: option
      }
      NDownLoad(params, ITEM_URL.GET_AMAZON_SHOP_SALES, option)
    }

    onMounted(async () => {
      isLoadingAll.value = true
      await Promise.all([
        getItemDetail(),
        getDailyResult(),
        getMonthlyTrendSales(),
        getSales()
      ])

      isLoading.value = false
      isLoadingAll.value = false
    })

    return {
      isLoadingAll,
      conditionState,
      currentBreadCrumb,
      download,
      downloadMonth,
      downloadSeller,
      getDailyResult,
      getMonthlyTrendSales,
      getSales,
      isLoading,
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
