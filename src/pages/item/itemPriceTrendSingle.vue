<template>
  <ItemPriceTrendBreadCrumb :current-bread-crumb="currentBreadCrumb" />

  <ItemPriceTrendTab :selectedTab="selectedTab" :listOfAsin="listOfAsin">
    <div class="main-box item">
      <Condition
        :isLoadingAsinContent="isLoadingAsinContent"
        :conditionState="conditionState"
        :itemState="itemState"
        @get-result="getItemDetail"
      />
      <Result
        :isLoadingDaily="isLoadingDaily"
        :isLoadingMonthly="isLoadingMonthly"
        :isLoadingSeller="isLoadingSeller"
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
</template>

<script>
import { defineComponent, onMounted, reactive, ref, computed } from 'vue'
import { useRoute } from 'vue-router'

import dayjs from 'dayjs'

import {
  getAmazonShopSales,
  getItemsTrendSales,
  getItemTrendDetail,
  getRelationAsins
} from 'src/api/item.js'
import { $t } from 'src/boot/i18n'
import store from 'src/store/index.js'
import { arrayToString, getAddDate, downloadCsv, downloadExcel } from 'src/util'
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

    const { dateStart, dateEnd } = initDate('amazon')
    const market = 'amazon'

    const listOfAsin = ref([])
    const selectedTab = ref(route.query?.asin || '')
    const currentBreadCrumb = ref([])
    const isLoadingAsinContent = ref(false)
    const isLoadingDaily = ref(false)
    const isLoadingMonthly = ref(false)
    const isLoadingSeller = ref(false)
    const showingType = ref(1)

    const uic = decodeURIComponent(
      arrayToString(route.query?.unique_item_code) || ''
    )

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

    const conditionState = reactive({
      market,
      date_type: 'day',
      reportType: 1,
      unique_item_code: uic,
      startDate: dateStart,
      endDate: dateEnd
    })

    const thisYearDateEnd = new Date(dayjs(dateEnd).format('YYYY-MM'))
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

    const itemState = reactive({
      itemTitle: '',
      itemImage: '',
      itemUrl: '',
      asin: '',
      price: '',
      reviewNum: '',
      reviewRate: '',
      updatedAt: ''
    })

    const resultState = reactive({
      sales: [],
      prices: [],
      minPrices: [],
      monthly: [],
      categoryRanks: [],
      item_title: ''
    })

    const getItemsAsin = async () => {
      const toDay = new Date()
      const last420Day = getAddDate(toDay, 'day', -lastMaxDay())
      const params = {
        unique_item_code: conditionState.unique_item_code,
        date_type: 'day',
        date_start: dayjs(last420Day).format('YYYY-MM-DD'),
        date_end: dayjs(toDay).format('YYYY-MM-DD')
      }

      const {
        data: { data }
      } = await getRelationAsins(params)

      if (data?.top10?.length === 0) {
        return
      }

      listOfAsin.value = data.top10.map((list) => {
        return {
          unique_item_code: list.unique_item_code,
          asin: list.asin,
          item_url: list.item_url,
          sales: list.sales || 0
        }
      })
    }

    const getItemDetail = async () => {
      isLoadingAsinContent.value = true
      isLoadingDaily.value = true
      const params = {
        market,
        unique_item_code: conditionState.unique_item_code,
        date_start: conditionState.startDate,
        date_end: conditionState.endDate,
        with_sales: 1 // In case of amazon -> always 1
      }
      try {
        const { data } = await getItemTrendDetail(params)
        const info = data.data.info
        itemState.itemTitle = info.item_title
        itemState.itemImage = info.item_image
          ? info.item_image.replace('_AC_US60_da.', '')
          : ''
        itemState.itemUrl = info.item_url
        itemState.asin = info.asin
        itemState.price = info.price
        itemState.reviewNum = info.review_num
        itemState.reviewRate = info.review_rate
        itemState.updatedAt = info.updated_at
        selectedTab.value = info.asin

        resultState.item_title = info.item_title
        resultState.prices = data.data.price
        resultState.minPrices = data.data.min_price
        resultState.categoryRanks = data.data.category_rank
        resultState.sales = data.data.sales_data

        showingType.value = conditionState.reportType

        currentBreadCrumb.value = [
          { linkName: info.item_title },
          { linkName: $t('$gotoItemDetail') }
        ]
      } finally {
        isLoadingAsinContent.value = false
        isLoadingDaily.value = false
      }
    }

    const getTrendSales = async () => {
      isLoadingMonthly.value = true
      const params = {
        market,
        unique_item_codes: [conditionState.unique_item_code],
        date_type: 'month',
        date_start: monthlyConditionState.startDate,
        date_end: monthlyConditionState.endDate
      }
      try {
        const response = await getItemsTrendSales(params)
        const salesData = response.data.data.list[0].trend.map((value) => {
          return {
            date: value.date,
            sales: Math.round(value.sales / 1000),
            num: value.num
          }
        })
        resultState.monthly = salesData
      } finally {
        isLoadingMonthly.value = false
      }
    }

    const getSales = async () => {
      isLoadingSeller.value = true
      const params = {
        unique_item_code: conditionState.unique_item_code,
        sort_type: conditionState.sort_type,
        order_type: conditionState.order_type
      }
      try {
        const { data } = await getAmazonShopSales(params)
        resultState.seller = data.data
      } finally {
        isLoadingSeller.value = true
      }
    }

    const download = async (option) => {
      const outputData = dailyData()
      if (option === 'csv') {
        downloadCsv(outputData)
      } else {
        downloadExcel(outputData)
      }
    }

    const dailyData = () => {
      const categories = resultState.categoryRanks.map((element) => {
        return element.cid_path_title
      })

      categories.shift()
      const header = ['日時', '売上指数', '価格', '最低価格', ...categories]
      const content = resultState.sales.map((element) => {
        return [element.date, element.sales]
      })

      resultState.prices.forEach((element, index) => {
        content[index].push(element.value)
      })

      resultState.minPrices.forEach((element, index) => {
        content[index].push(element.value)
      })

      resultState.categoryRanks.forEach((element, index) => {
        if (index > 0) {
          element.trend.forEach((rankElement, rankIndex) => {
            const ranking = rankElement.rank > 0 ? rankElement.rank : '圏外'
            content[rankIndex].push(ranking)
          })
        }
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

    const sellerData = async () => {
      const params = {
        unique_item_code: conditionState.unique_item_code,
        sort_type: conditionState.sort_type,
        order_type: conditionState.order_type,
        page_size: resultState.seller.total_num
      }
      const { data } = await getAmazonShopSales(params)
      const header = [
        'asin',
        '商品URL',
        '価格',
        'ショップ名',
        '最近7日売上指数（千円）',
        '最近14日売上指数（千円）',
        '最近30日売上指数（千円）'
      ]
      const content = data.data.list.map((element) => {
        return [
          itemState.asin,
          itemState.itemUrl,
          element.last_30_price,
          element.shop_title,
          element.last_7_sales,
          element.last_14_sales,
          element.last_30_sales
        ]
      })

      return [header, ...content]
    }

    const downloadSeller = async (option) => {
      const outputData = await sellerData()
      if (option === 'csv') {
        downloadCsv(outputData)
      } else {
        downloadExcel(outputData)
      }
    }

    onMounted(() => {
      getItemsAsin()
      getItemDetail()
      getTrendSales()
      getSales()
    })
    return {
      conditionState,
      currentBreadCrumb,
      listOfAsin,
      selectedTab,
      monthlyConditionState,
      itemState,
      resultState,
      isLoadingAsinContent,
      isLoadingDaily,
      isLoadingMonthly,
      isLoadingSeller,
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
