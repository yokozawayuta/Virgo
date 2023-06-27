<template>
  <item-price-trend-bread-crumb :current-bread-crumb="currentBreadCrumb" />

  <item-price-trend-tab :selected-tab="selectedTab" :list-of-asin="listOfAsin">
    <div class="main-box">
      <Condition
        :conditionState="conditionState"
        :itemState="itemState"
        @get-result="getTrendSales"
      />
      <Result
        :isLoading="isLoading"
        :conditionState="conditionState"
        :resultState="resultState"
        :monthlyConditionState="monthlyConditionState"
        :showingType="showingType"
        @get-result="getTrendSales"
        @download="download"
      />
    </div>
  </item-price-trend-tab>
</template>

<script>
import { defineComponent, onMounted, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import dayjs from 'dayjs'

import {
  getItemsTrendSales,
  getItemsTrendRank,
  getItemTrendDetail,
  ITEM_URL
} from 'src/api/item.js'
import { $t } from 'src/boot/i18n'
import { NDownLoad } from 'src/util'
import { getMonthsInRange } from 'src/util/date.js'

import ItemPriceTrendBreadCrumb from 'src/components/pages/item/breadCrumb/ItemPriceTrendBreadCrumb.vue'
import Condition from 'src/components/pages/item/itemPriceTrendSingle/Condition.vue'
import Result from 'src/components/pages/item/itemPriceTrendSingle/Result.vue'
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
    const router = useRouter()
    console.log(router)
    const { dateStart, dateEnd } = initDate('amazon')
    const market = 'amazon'
    const listOfAsin = []

    const selectedTab = ref('')
    const currentBreadCrumb = ref([])
    const isLoading = ref(true)
    const showingType = ref(1)

    const conditionState = reactive({
      market,
      date_type: 'day',
      reportType: 1,
      unique_item_code: route.query?.unique_item_code
        ? decodeURIComponent(route.query?.unique_item_code)
        : '',
      startDate: dateStart,
      endDate: dateEnd
    })

    const monthlyConditionState = reactive({
      market,
      date_type: 'month',
      unique_item_code: route.query?.unique_item_code
        ? decodeURIComponent(route.query?.unique_item_code)
        : '',
      startDate: dayjs(dateStart).format('YYYY-MM'),
      endDate: dayjs(dateEnd).format('YYYY-MM'),
      options: getMonthsInRange(dateStart, dateEnd)
    })

    const itemState = reactive({
      itemTitle: '',
      itemImage: '',
      itemUrl: '',
      rankAsin: '',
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
      itemState.itemTitle = info.item_title
      itemState.itemImage = info.item_image
      itemState.itemUrl = info.item_url
      itemState.rankAsin = info.rank_asin
      itemState.price = info.price
      itemState.reviewNum = info.review_num
      itemState.reviewRate = info.review_rate
      itemState.updatedAt = info.updated_at

      resultState.prices = data.data.price
      resultState.minPrices = data.data.min_price

      currentBreadCrumb.value = [
        { linkName: info.item_title },
        { linkName: $t('$gotoItemDetail') }
      ]
    }

    const getTrendSales = async (dateType) => {
      isLoading.value = true
      const params = {
        market,
        unique_item_codes: [conditionState.unique_item_code],
        date_type: dateType,
        date_start:
          dateType === 'day'
            ? conditionState.startDate
            : monthlyConditionState.startDate,
        date_end:
          dateType === 'day'
            ? conditionState.endDate
            : monthlyConditionState.endDate
      }
      const response = await getItemsTrendSales(params)
      if (dateType === 'day') {
        const salesData = response.data.data.list[0].trend.map((value) => {
          return {
            date: value.date,
            sales: value.sales,
            num: value.num
          }
        })
        resultState.sales = salesData
      } else if (dateType === 'month') {
        const salesData = response.data.data.list[0].trend.map((value) => {
          return {
            date: value.date,
            sales: value.sales / 1000,
            num: value.num
          }
        })
        resultState.monthly = salesData
      }
      showingType.value = conditionState.reportType
      isLoading.value = false
    }

    const getTrendRank = async () => {
      const params = {
        market,
        unique_item_codes: [conditionState.unique_item_code],
        date_type: 'day',
        date_start: conditionState.startDate,
        date_end: conditionState.endDate
      }
      const response = await getItemsTrendRank(params)
      resultState.categoryRanks = response.data.data.list[0].category_rank
    }

    const download = async (option) => {
      console.log('download', option)
      const params = {
        market,
        unique_item_codes: [conditionState.unique_item_code],
        date_type: option.isDay ? 'day' : 'month',
        date_start: option.isDay
          ? conditionState.startDate
          : monthlyConditionState.startDate,
        date_end: option.isDay
          ? conditionState.endDate
          : monthlyConditionState.endDate,
        dl_type: option.type
      }
      try {
        // FIXME: 現在は仮のURL
        // 上海にURL問い合わせ中
        NDownLoad(params, ITEM_URL.GETITEMSTRENDSALES, option.type)
      } catch (e) {
        console.log(e)
      }
    }

    onMounted(() => {
      Promise.all([
        getItemDetail(),
        getTrendSales('day'),
        getTrendSales('month'),
        getTrendRank()
      ]).finally(() => {
        isLoading.value = false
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
      showingType,
      download,
      getTrendSales
    }
  }
})
</script>
