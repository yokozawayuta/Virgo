<template>
  <item-price-trend-bread-crumb :current-bread-crumb="currentBreadCrumb" />

  <item-price-trend-tab :selected-tab="selectedTab" :list-of-asin="listOfAsin">
    <div class="main-box">
      <Condition :conditionState="conditionState" :itemState="itemState" />
      <Result :isLoading="isLoading" :resultState="resultState" />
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
  getItemTrendDetail
} from 'src/api/item.js'
import { $t } from 'src/boot/i18n'

import ItemPriceTrendBreadCrumb from 'src/components/pages/item/breadCrumb/ItemPriceTrendBreadCrumb.vue'
import ItemPriceTrendTab from 'src/components/pages/item/tab/ItemPriceTrendTab.vue'

import { initDate } from 'src/pages/shop/commonJs/date'

import Condition from './Condition.vue'
import Result from './Result.vue'

export default defineComponent({
  components: {
    Condition,
    ItemPriceTrendBreadCrumb,
    ItemPriceTrendTab,
    Result
  },
  setup(props, { emit }) {
    const route = useRoute()
    const router = useRouter()
    console.log(router)
    const { dateStart, dateEnd } = initDate()
    const market = 'amazon'
    const selectedTab = ''
    const listOfAsin = []

    const currentBreadCrumb = ref([])
    const isLoading = ref(true)

    const conditionState = reactive({
      endDate: dateEnd,
      market,
      date_type: 'day',
      reportType: 1,
      unique_item_code: route.query?.unique_item_code
        ? decodeURIComponent(route.query?.unique_item_code)
        : '',
      startDate: dateStart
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
      monthly: [],
      categoryRanks: []
    })

    const getItemDetail = async () => {
      const params = {
        market,
        unique_item_code: conditionState.unique_item_code,
        date_start: conditionState.startDate,
        date_end: conditionState.endDate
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

      currentBreadCrumb.value = [
        { linkName: info.item_title },
        { linkName: $t('$gotoItemDetail') }
      ]
    }

    const getTrendSales = async (dateType) => {
      const startMonth = dayjs(conditionState.startDate).format('YYYY-MM')
      const endMonth = dayjs(conditionState.startDate).format('YYYY-MM')
      const params = {
        market,
        unique_item_codes: [conditionState.unique_item_code],
        date_type: dateType,
        date_start: dateType === 'day' ? conditionState.startDate : startMonth,
        date_end: dateType === 'day' ? conditionState.endDate : endMonth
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
            sales: value.sales,
            num: value.num
          }
        })
        resultState.monthly = salesData
      }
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
      isLoading,
      itemState,
      listOfAsin,
      resultState,
      selectedTab
    }
  }
})
</script>
