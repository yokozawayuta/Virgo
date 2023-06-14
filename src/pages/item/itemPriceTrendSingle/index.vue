<template>
  <div class="main-box">
    <Condition :conditionState="conditionState" :itemState="itemState" />
    <Result :isLoading="isLoading" :resultState="resultState" />
  </div>
</template>

<script>
import { defineComponent, onMounted, reactive, ref } from 'vue'

import { initDate } from 'src/pages/shop/commonJs/date'
import { useRoute, useRouter } from 'vue-router'
import {
  getItemsTrendSales,
  getItemsTrendRank,
  getItemTrendDetail
} from 'src/api/item.js'

import Condition from './Condition.vue'
import Result from './Result.vue'

export default defineComponent({
  components: {
    Condition,
    Result
  },
  setup(props, { emit }) {
    const route = useRoute()
    const router = useRouter()
    console.log(router)
    const { dateStart, dateEnd } = initDate()

    const isLoading = ref(true)

    const conditionState = reactive({
      endDate: dateEnd,
      market: 'amazon',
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
      console.log(data)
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

    const getDayData = async () => {
      const params = {
        market: 'amazon',
        unique_item_codes: [conditionState.unique_item_code],
        date_type: 'day',
        date_start: conditionState.startDate,
        date_end: conditionState.endDate
      }
      const response = await getItemsTrendSales(params)
      const salesDatas = response.data.data.list[0].trend.map((value) => {
        return {
          date: value.date,
          sales: value.sales,
          num: value.num
        }
      })
      resultState.sales = salesDatas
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

      console.log('rankis------')
      console.log(resultState.categoryRanks)
      console.log('rankis------')
    }

    onMounted(async () => {
      await getItemDetail()
      await getDayData()
      await getTrendRank()
      isLoading.value = false
    })
    return {
      conditionState,
      itemState,
      resultState,
      isLoading
    }
  }
})
</script>
<style scoped lang="scss"></style>
