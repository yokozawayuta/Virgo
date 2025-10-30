<template>
  <div v-loading="isLoadingDaily">
    <ItemPriceTrendBreadCrumb :current-bread-crumb="currentBreadCrumb" />
    <Calculation
      market="amazon"
      :syncLocal="true"
      classType="save-to-local-type"
      @change="initData"
    ></Calculation>
    <ItemPriceTrendTab :listOfAsin="asinTab">
      <template #content>
        <div class="main-box item">
          <Condition
            :isLoadingAsinContent="!isFinished"
            :isAll="isAll"
            :top10Asin="top10Asin"
            :listOfAsin="listOfAsin"
            :conditionState="conditionState"
            @get-result="isAll ? getDailyResult() : getItemDetail()"
          />
          <Result
            :isAll="isAll"
            :isFinished="isFinished"
            :showingType="showingType"
            :isLoadingDailySales="isLoadingDailySales"
            :isLoadingPriceTransition="isLoadingPriceTransition"
            :isLoadingMonthlySales="isLoadingMonthlySales"
            :resultState="resultState"
            :monthlyConditionState="monthlyConditionState"
            :isLoadingSeller="isLoadingSeller"
            @get-result-month="getMonthlyTrendSales"
            @download="isAll ? download($event) : download1($event)"
            @downloadMonth="downloadMonth"
            @downloadSeller="downloadSeller"
            @orderType="getAmazonSales($event)"
          />
        </div>
      </template>
    </ItemPriceTrendTab>
    
    <!-- PDFエクスポートボタン -->
    <div class="pdf-export-container">
      <PdfExportButton 
        target-selector=".main-box"
        :filename="`${(conditionState?.market || 'amazon').charAt(0).toUpperCase() + (conditionState?.market || 'amazon').slice(1)}_商品分析_ASIN動向_${new Date().toISOString().split('T')[0].replace(/-/g, '')}`"
        :include-csv="true"
      />
    </div>
  </div>
</template>
<script>
import { reactive, ref, watch } from 'vue'
import { useRoute } from 'vue-router'

import { getLocal } from '../shop/list/compare/compare'

import {
  getItemsTrendSales,
  getItemTrendDetail,
  getAsinGroupTrendSales,
  getRelationAsins,
  getAmazonShopSales,
  getItemsTrendPrice
} from '@/api/item.js'
import { $t } from '@/boot/i18n'
import Calculation from '@/components/Calculation'
import PdfExportButton from '@/components/PdfExportButton.vue'
import ItemPriceTrendBreadCrumb from '@/components/pages/item/breadCrumb/ItemPriceTrendBreadCrumb.vue'
import Condition from '@/components/pages/item/itemPriceTrend/Condition.vue'
import Result from '@/components/pages/item/itemPriceTrend/Result.vue'
import ItemPriceTrendTab from '@/components/pages/item/tab/ItemPriceTrendTab.vue'
import { initDate } from '@/pages/shop/commonJs/date'
import { downloadCsv, downloadExcel, getMonthsInRange } from '@/util'

export default {
  components: {
    ItemPriceTrendBreadCrumb,
    ItemPriceTrendTab,
    Condition,
    Result,
    Calculation,
    PdfExportButton
  },

  provides: ['trendSalesApiGetDone'],
  setup(props, { emit }) {
    const currentBreadCrumb = ref([])
    const route = useRoute()
    const isAll = ref(false) // 判断是全体 还是子asin
    if (!route.query.asin) {
      isAll.value = true
    }
    const { dateStart, dateEnd } = initDate('amazon')
    const conditionState = reactive({
      market: 'amazon',
      date_type: 'day',
      reportType: 1,
      unique_item_code: decodeURIComponent(route.query?.unique_item_code),
      startDate: dateStart,
      endDate: dateEnd,
      itemInfo: {
        // 商品信息
        itemTitle: '',
        itemUrl: '',
        asin: '',
        price: '',
        updatedAt: '',
        reviewNum: '',
        reviewRate: '',
        itemImage: ''
      }
    })
    const resultState = reactive({
      sales: [],
      prices: [],
      monthly: [],
      seller: {},
      minPrices: [],
      categoryRanks: [],
      item_title: ''
    })
    const showingType = ref(1)
    const isFinished = ref(false)
    // 获取子asin面包屑 以及日次数据
    const getItemDetail = async () => {
      if (!isAll.value) {
        isFinished.value = false
      }
      showingType.value = conditionState.reportType
      const params = {
        market: 'amazon',
        unique_item_code: conditionState.unique_item_code,
        date_start: conditionState.startDate,
        date_end: conditionState.endDate,
        with_sales: 1 // In case of amazon -> always 1
      }
      const { data } = await getItemTrendDetail(params)
      const info = data.data.info
      currentBreadCrumb.value = [
        { linkName: info.item_title },
        { linkName: $t('$gotoItemDetail') }
      ]
      if (!isAll.value) {
        conditionState.itemInfo.itemTitle = info.item_title
        conditionState.itemInfo.itemImage = info.item_image
          ? info.item_image.replace('_AC_US60_da.', '')
          : ''
        conditionState.itemInfo.itemUrl = info.item_url
        conditionState.itemInfo.asin = info.asin
        conditionState.itemInfo.price = info.price
        conditionState.itemInfo.reviewNum = info.review_num
        conditionState.itemInfo.reviewRate = info.review_rate
        conditionState.itemInfo.updatedAt = info.updated_at
        resultState.item_title = info.item_title
        resultState.prices = data.data.price
        resultState.minPrices = data.data.min_price
        resultState.categoryRanks = data.data.category_rank
        resultState.sales = data.data.sales_data
      }
      if (!isAll.value) {
        isFinished.value = true
      }
    }
    // 获取 出品者数
    const getAmazonSales = async (param) => {
      isLoadingSeller.value = true
      const params = {
        unique_item_code: conditionState.unique_item_code,
        page: param?.page || 1,
        is_asin_group: isAll.value ? 1 : 0,
        sort_type: param?.prop || 'last_30_sales',
        order_type: param?.order === 'ascending' ? 'asc' : 'desc'
      }
      const { data } = await getAmazonShopSales(params)
      resultState.seller = data.data
      isLoadingSeller.value = false
    }
    // 获取子asin 更具是否含有asin 去修改uniqu_item_code
    const getItemsAsin = async () => {
      showingType.value = conditionState.reportType
      const params = {
        unique_item_code: decodeURIComponent(route.query?.unique_item_code),
        date_type: 'day',
        date_start: conditionState.startDate,
        date_end: conditionState.endDate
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
      if (data.other_sales * 1 > 0) {
        top10Asin.value.push({
          unique_item_code: '',
          asin: 'その他',
          item_url: '',
          sales: data.other_sales
        })
      }
      asinTab.value = data.top10.map(normalizeAsinList)
      asinTab.value.unshift({
        unique_item_code: route.query.unique_item_code,
        asin: '',
        item_url: '',
        sales: 0
      })
      uicList.value = [...data.top10, ...data.top11_20].map(
        (item) => item.unique_item_code
      )
      if (!isAll.value) {
        listOfAsin.value.forEach((element) => {
          if (element.asin === route.query.asin) {
            conditionState.unique_item_code = element.unique_item_code
          }
        })
        getItemDetail()
      } else {
        getItemDetail()
        getDailyResult()
      }
      getMonthlyTrendSales()
      getAmazonSales()
    }
    /** 获取组的日次数据 */
    const getDailyResult = async () => {
      isFinished.value = false
      resultState.prices = []
      resultState.sales = []
      showingType.value = conditionState.reportType
      isLoadingDailySales.value = true
      isLoadingPriceTransition.value = true
      const params = {
        market: 'amazon',
        unique_item_codes: uicList.value,
        date_start: conditionState.startDate,
        date_end: conditionState.endDate
      }

      const { data: res } = await getItemsTrendPrice(params)
      resultState.prices = res.data
      const params1 = {
        market: 'amazon',
        unique_item_code: conditionState.unique_item_code,
        date_type: 'day',
        date_start: conditionState.startDate,
        date_end: conditionState.endDate,
        with_sales: 1 // In case of amazon -> always 1
      }
      const { data: data1 } = await getAsinGroupTrendSales(params1)
      resultState.sales = data1.data.trend
      isLoadingDailySales.value = false
      isLoadingPriceTransition.value = false
      isFinished.value = true
    }
    // 获取月销售额
    const getMonthlyTrendSales = async () => {
      isLoadingMonthlySales.value = true
      if (isAll.value) {
        // asin组月销售额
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
      } else {
        const params = {
          market: 'amazon',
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
      }
      isLoadingMonthlySales.value = false
    }
    getItemsAsin() // 获取asin数组 根据asin是否含有 再去修改uniqu_item_code

    // 获取tab
    const asinTab = ref([])
    const top10Asin = ref([])
    const listOfAsin = ref([])
    const uicList = ref([])
    // 初始化 1.先获取子asin列表 2如果是组的话 获取组的日次数据，面包屑数据，月数据， 出品者数3如果有asin的话先用asin 获取uniqu_item_code 然后获取面包屑，月数据，出品者数

    // 改变tab
    watch(
      () => route.query.asin,
      () => {
        if (route.path.indexOf('/item/asinTrend') > -1) {
          if (
            new Date(conditionState.startDate).getTime() >
            new Date(conditionState.endDate).getTime()
          ) {
            const { dateStart, dateEnd } = initDate('amazon')
            conditionState.startDate = dateStart
            conditionState.endDate = dateEnd
          }
          if (
            new Date(monthlyConditionState.startDate).getTime() >
            new Date(monthlyConditionState.endDate).getTime()
          ) {
            const monthRange = getLocal('amazonshop-dateRange').monthRange
            monthlyConditionState.startDate = monthRange.start
            monthlyConditionState.endDate = monthRange.end
          }
          if (!route.query.asin) {
            // 防止页面跳转到新页面时还监听
            isAll.value = true
            getDailyResult()
          } else {
            isAll.value = false
            listOfAsin.value.forEach((element) => {
              if (element.asin === route.query.asin) {
                conditionState.unique_item_code = element.unique_item_code
              }
            })
          }
          getItemDetail()
          getMonthlyTrendSales()
          getAmazonSales()
        }
      }
    )
    /** 获取数据 */
    const isLoadingDailySales = ref(true)
    const isLoadingPriceTransition = ref(true)
    const isLoadingSeller = ref(true)

    const monthRange = getLocal('amazonshop-dateRange').monthRange
    const monthlyConditionState = reactive({
      market: 'amazon',
      date_type: 'month',
      unique_item_code: conditionState.unique_item_code,
      startDate: monthRange.start,
      endDate: monthRange.end,
      options: getMonthsInRange(monthRange.start, monthRange.end)
    })
    const isLoadingMonthlySales = ref(true)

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
    const dailySalesData = () => {
      const header = ['日時', '売上指数']
      const content = resultState.sales.map((element) => {
        return [element.date, element.sales * 1]
      })
      return [header, ...content]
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
    const download1 = async (option) => {
      const outputData = dailyData()
      if (option.type === 'csv') {
        downloadCsv(outputData)
      } else {
        downloadExcel(outputData)
      }
    }

    const dailyData = () => {
      const categories = resultState.categoryRanks.map((element) => {
        return element.cid_path_title
      })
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
        element.trend.forEach((rankElement, rankIndex) => {
          const ranking = rankElement.rank > 0 ? rankElement.rank : '圏外'
          content[rankIndex].push(ranking)
        })
      })
      return [header, ...content]
    }
    const downloadSeller = async (option, order) => {
      const outputData = await sellerData(order)
      if (option === 'csv') {
        downloadCsv(outputData)
      } else {
        downloadExcel(outputData)
      }
    }
    const sellerData = async (order) => {
      const header = [
        '店舗asin',
        '店舗URL',
        '価格',
        'ショップ名',
        '最近7日売上指数（千円）',
        '最近14日売上指数（千円）',
        '最近30日売上指数（千円）'
      ]
      const params = {
        unique_item_code: conditionState.unique_item_code,
        page: 1,
        page_size: 999,
        is_asin_group: isAll.value ? 1 : 0,
        sort_type: order?.prop || 'last_30_sales',
        order_type: order?.order === 'ascending' ? 'asc' : 'desc'
      }
      const { data } = await getAmazonShopSales(params)
      const content = data.data.list.map((element) => {
        return [
          element.shop_asin,
          element.shop_url,
          element.last_30_price,
          element.shop_title,
          Number(element.last_7_sales / 1000),
          Number(element.last_14_sales / 1000),
          Number(element.last_30_sales / 1000)
        ]
      })

      return [header, ...content]
    }
    const monthlyData = () => {
      const header = ['月别', '売上指数（千円）']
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

    function initData() {
      getItemsAsin()
      if (isAll.value) {
        getDailyResult()
      } else {
        getItemDetail()
      }
      getMonthlyTrendSales()
      getAmazonSales()
    }
    return {
      isAll,
      conditionState,
      currentBreadCrumb,
      listOfAsin,
      top10Asin,
      getDailyResult,
      asinTab,
      showingType,
      isLoadingDailySales,
      isLoadingPriceTransition,
      resultState,
      monthlyConditionState,
      isLoadingMonthlySales,
      isFinished,
      getItemsAsin,
      getMonthlyTrendSales,
      download,
      download1,
      downloadSeller,
      downloadMonth,
      getItemDetail,
      getAmazonSales,
      isLoadingSeller,
      initData
    }
  }
}
</script>

<style scoped lang="scss">
.pdf-export-container {
  position: fixed;
  top: 110px;
  right: 20px;
  z-index: 1000;
}
</style>
