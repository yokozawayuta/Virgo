<template>
  <!-- <div v-loading="isLoadingAll"> -->
  <ItemPriceTrendBreadCrumb :current-bread-crumb="currentBreadCrumb" />

  <ItemPriceTrendTab :selectedTab="selectedTab" :listOfAsin="listOfAsin">
    <div class="main-box">
      <Condition
        :conditionState="conditionState"
        :itemState="itemState"
        @get-result="getItemDetail"
      />
      <Result
        :isLoading="isLoading"
        :isLoading2="isLoading2"
        :isLoading3="isLoading3"
        :isLoading4="isLoading4"
        :conditionState="conditionState"
        :resultState="resultState"
        :monthlyConditionState="monthlyConditionState"
        :showingType="showingType"
        @get-result="getTrendSales"
        @get-result-sales="getSales"
        @download="download"
        @downloadMonth="downloadMonth"
        @downloadSeller="downloadSeller"
      />
    </div>
  </ItemPriceTrendTab>
  <!-- </div> -->
</template>

<script>
import { defineComponent, onMounted, reactive, ref } from 'vue'
import { useRoute } from 'vue-router'

import dayjs from 'dayjs'

import {
  getAmazonShopSales,
  getItemsTrendSales,
  getItemTrendDetail,
  getRelationAsins,
  ITEM_URL
} from 'src/api/item.js'
import { $t } from 'src/boot/i18n'
import { NDownLoad, arrayToString, getAddDate } from 'src/util'
import { getMonthsInRange } from 'src/util/date.js'

import ItemPriceTrendBreadCrumb from 'src/components/pages/item/breadCrumb/ItemPriceTrendBreadCrumb.vue'
import Condition from 'src/components/pages/item/itemPriceTrendSingle/Condition.vue'
import Result from 'src/components/pages/item/itemPriceTrendSingle/Result.vue'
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
    // const isLoadingAll = ref(false)
    const selectedTab = ref('')
    const currentBreadCrumb = ref([])
    const isLoading = ref(false)
    const isLoading2 = ref(false)
    const isLoading3 = ref(false)
    const isLoading4 = ref(false)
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
      endDate: dateEnd
    })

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

    const itemState = reactive({
      itemTitle: '',
      itemImage: '',
      itemUrl: '',
      asin: '',
      price: 0,
      reviewNum: '',
      reviewRate: 0,
      updatedAt: ''
    })

    const resultState = reactive({
      sales: [],
      prices: [],
      minPrices: [],
      monthly: [],
      categoryRanks: []
    })

    const getItemsAsin = async () => {
      isLoading.value = true
      const toDay = new Date()
      const last30Day = getAddDate(toDay, 'day', -30)
      const params = {
        unique_item_code: conditionState.unique_item_code,
        date_type: 'day',
        date_start: dayjs(last30Day).format('YYYY-MM-DD'),
        date_end: dayjs(toDay).format('YYYY-MM-DD')
      }

      const {
        data: { data }
      } = await getRelationAsins(params)

      listOfAsin.value = data.top10.map((list) => {
        return {
          unique_item_code: list.unique_item_code,
          asin: list.asin,
          item_url: list.item_url,
          sales: list.sales || 0
        }
      })
      isLoading.value = false
    }
    // getItemsAsin()

    const getItemDetail = async () => {
      isLoading2.value = true
      const params = {
        market,
        unique_item_code: conditionState.unique_item_code,
        date_start: conditionState.startDate,
        date_end: conditionState.endDate,
        with_sales: 1 // amazonの場合は常に1で取得
      }

      const { data } = await getItemTrendDetail(params)
      const info = data.data.info
      itemState.itemTitle = info.item_title
      itemState.itemImage = info.item_image
      itemState.itemUrl = info.item_url
      itemState.asin = info.asin
      itemState.price = info.price
      itemState.reviewNum = info.review_num
      itemState.reviewRate = info.review_rate
      itemState.updatedAt = info.updated_at
      selectedTab.value = info.asin

      resultState.prices = data.data.price
      resultState.minPrices = data.data.min_price
      resultState.categoryRanks = data.data.category_rank
      resultState.sales = data.data.sales_data

      showingType.value = conditionState.reportType

      currentBreadCrumb.value = [
        { linkName: info.item_title },
        { linkName: $t('$gotoItemDetail') }
      ]
      isLoading2.value = false
    }
    // getItemDetail()

    const getTrendSales = async () => {
      isLoading3.value = true
      const params = {
        market,
        unique_item_codes: [conditionState.unique_item_code],
        date_type: 'month',
        date_start: monthlyConditionState.startDate,
        date_end: monthlyConditionState.endDate
      }
      const response = await getItemsTrendSales(params)
      const salesData = response.data.data.list[0].trend.map((value) => {
        return {
          date: value.date,
          sales: Math.round(value.sales / 1000),
          num: value.num
        }
      })
      resultState.monthly = salesData
      isLoading3.value = false
    }
    // getTrendSales()

    const getSales = async () => {
      isLoading4.value = true
      const params = {
        unique_item_code: conditionState.unique_item_code,
        sort_type: conditionState.sort_type,
        order_type: conditionState.order_type
      }
      const { data } = await getAmazonShopSales(params)

      resultState.seller = data.data
      isLoading4.value = false
    }
    // getSales()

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

    onMounted(() => {
      // isLoadingAll.value = true
      Promise.all([
        getItemsAsin(),
        getItemDetail(),
        getTrendSales(),
        getSales()
      ]).finally(() => {
        // isLoadingAll.value = false
      })
    })
    return {
      conditionState,
      currentBreadCrumb,
      listOfAsin,
      selectedTab,
      monthlyConditionState,
      itemState,
      resultState,
      isLoading,
      isLoading2,
      isLoading3,
      isLoading4,
      // isLoadingAll,
      showingType,
      download,
      getItemDetail,
      getTrendSales,
      getSales,
      downloadMonth,
      downloadSeller
    }
  }
})
</script>
