<template>
  <div class="main-box">
    <Condition :conditionState="conditionState" :itemState="itemState" />
    <Result />
  </div>
</template>

<script>
import { defineComponent, onMounted, reactive } from 'vue'

import { initDate } from 'src/pages/shop/commonJs/date'
import { useRoute, useRouter } from 'vue-router'
import { getItemsTrendSales, getItemTrendDetail } from 'src/api/item.js'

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

      console.log(data)
      console.log(itemState)
    }

    const getDayData = async () => {
      const params = {
        market: 'amazon',
        unique_item_codes: [conditionState.unique_item_code],
        date_type: 'day',
        date_start: conditionState.startDate,
        date_end: conditionState.endDate
      }
      console.log(params)
      const response = await getItemsTrendSales(params)
      console.log(response)
    }
    onMounted(() => {
      getItemDetail()
      getDayData()
    })
    return {
      conditionState,
      itemState
    }
  }
})
</script>
<style scoped lang="scss"></style>
