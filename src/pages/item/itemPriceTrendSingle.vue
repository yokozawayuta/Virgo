<template>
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
      @get-result="getTrendSales"
    />
  </div>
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
import { getMonthsInRange } from 'src/util/date.js'

import Condition from 'src/components/pages/item/itemPriceTrendSingle/Condition.vue'
import Result from 'src/components/pages/item/itemPriceTrendSingle/Result.vue'

import { initDate } from 'src/pages/shop/commonJs/date'

export default defineComponent({
  components: {
    Condition,
    Result
  },
  setup(props, { emit }) {
    const route = useRoute()
    const router = useRouter()
    console.log(router)
    const { dateStart, dateEnd } = initDate('amazon')

    const isLoading = ref(true)

    const conditionState = reactive({
      market: 'amazon',
      date_type: 'day',
      reportType: 1,
      unique_item_code: route.query?.unique_item_code
        ? decodeURIComponent(route.query?.unique_item_code)
        : '',
      startDate: dateStart,
      endDate: dateEnd
    })

    const monthlyConditionState = reactive({
      market: 'amazon',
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
      monthly: [],
      categoryRanks: []
    })

    const getItemDetail = async () => {
      const params = {
        market: 'amazon',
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
    }

    const getTrendSales = async (dateType) => {
      isLoading.value = true
      const params = {
        market: 'amazon',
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
      isLoading.value = false
    }

    const getTrendRank = async () => {
      const params = {
        market: 'amazon',
        unique_item_codes: [conditionState.unique_item_code],
        date_type: 'day',
        date_start: conditionState.startDate,
        date_end: conditionState.endDate
      }
      const response = await getItemsTrendRank(params)
      resultState.categoryRanks = response.data.data.list[0].category_rank
      console.log(resultState.categoryRanks)
      console.log('ppppppppp')
    }

    onMounted(async () => {
      await getItemDetail()
      await getTrendSales('day')
      await getTrendSales('month')
      await getTrendRank()
      isLoading.value = false
    })
    return {
      conditionState,
      monthlyConditionState,
      itemState,
      resultState,
      isLoading,
      getTrendSales
    }
  }
})
</script>
