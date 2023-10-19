<template>
  <div v-loading="isLoadingDaily">
    <ItemPriceTrendBreadCrumb :current-bread-crumb="currentBreadCrumb" />

    <ItemPriceTrendTab :listOfAsin="asinTab">
      <template #content>
        <div class="main-box item">
          <Condition
            :isAll="isAll"
            :top10Asin="top10Asin"
            :listOfAsin="listOfAsin"
            :conditionState="conditionState"
            @get-result="isAll ? getDailyResult() : getItemsAsin()"
          />
          <Result
            :isAll="isAll"
            :isFinished="isFinished"
            :showingType="showingType"
            :isLoadingDaily="isLoadingDaily"
            :isLoadingMonthlySales="isLoadingMonthlySales"
            :resultState="resultState"
            :monthlyConditionState="monthlyConditionState"
            :isLoadingSeller="isLoadingSeller"
            @get-result-month="getMonthlyTrendSales"
            @download="isAll ? download($event) : download1($event)"
            @downloadMonth="downloadMonth"
            @downloadSeller="downloadSeller"
          />
        </div>
      </template>
    </ItemPriceTrendTab>
  </div>
</template>
<script>
import { reactive, ref, watch } from 'vue'
import { useRoute } from 'vue-router'

import {
  getItemsTrendSales,
  getItemTrendDetail,
  getAsinGroupTrendSales,
  getRelationAsins,
  getAmazonShopSales,
  getItemsTrendPrice
} from 'src/api/item.js'
import { $t } from 'src/boot/i18n'
import { downloadCsv, downloadExcel, getMonthsInRange } from 'src/util'

import ItemPriceTrendBreadCrumb from 'src/components/pages/item/breadCrumb/ItemPriceTrendBreadCrumb.vue'
import Condition from 'src/components/pages/item/itemPriceTrend/Condition.vue'
import Result from 'src/components/pages/item/itemPriceTrend/Result.vue'
import ItemPriceTrendTab from 'src/components/pages/item/tab/ItemPriceTrendTab.vue'

import { initDate } from 'src/pages/shop/commonJs/date'

import { getLocal } from '../shop/list/compare/compare'
export default {
  components: {
    ItemPriceTrendBreadCrumb,
    ItemPriceTrendTab,
    Condition,
    Result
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
    const isFinished = ref(false)
    // 获取子asin面包屑 以及日次数据
    const getItemDetail = async () => {
      isFinished.value = false
      if (history.state?.item_title) {
        currentBreadCrumb.value = [
          {
            linkName: $t('$asinList'),
            routerParam: {
              name: 'itemListItem',
              query: {
                catalogId: route.query.catalogId,
                Cpage: 'amazon'
              }
            }
          },
          { linkName: history.state.item_title },
          { linkName: $t('$gotoItemDetail') }
        ]
      } else {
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
          {
            linkName: $t('$asinList'),
            routerParam: {
              name: 'itemListItem',
              query: {
                catalogId: route.query.catalogId,
                Cpage: 'amazon'
              }
            }
          },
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
        isFinished.value = true
      }
    }
    getItemDetail()

    // 获取tab
    const asinTab = ref([])
    const top10Asin = ref([])
    const listOfAsin = ref([])
    const uicList = ref([])
    const showingType = ref(1)
    // 获取子asin
    const getItemsAsin = async () => {
      showingType.value = conditionState.reportType
      console.log(showingType.value)
      const params = {
        unique_item_code: conditionState.unique_item_code,
        date_type: 'day',
        date_start: conditionState.startDate,
        date_end: conditionState.endDate
      }
      const {
        data: { data }
      } = await getRelationAsins(params)

      if (data?.top10?.length === 0) {
        asinTab.value.unshift({
          unique_item_code: decodeURIComponent(route.query.unique_item_code),
          asin: '',
          item_url: '',
          sales: 0
        })
        return
      }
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
      asinTab.value = data.top10.map(normalizeAsinList)
      const asinTab20 = [...data.top10, ...data.top11_20]
      uicList.value = [...data.top10, ...data.top11_20].map(
        (item) => item.unique_item_code
      )
      let flag = true
      asinTab.value.forEach((item, index) => {
        if (item.asin === route.query.asin) {
          asinTab.value.unshift(asinTab.value.splice(index, 1)[0])
          flag = false
        }
      })
      let flag1 = true
      asinTab20.forEach((item, index) => {
        if (item.asin === route.query.asin) {
          flag1 = false
        }
      })
      if (flag1) {
        uicList.value.push(decodeURIComponent(route.query.unique_item_code))
      }
      if (flag) {
        listOfAsin.value.forEach((item) => {
          if (item.asin === route.query.asin) {
            asinTab.value.push(item)
          }
        })
      }
      asinTab.value.unshift({
        unique_item_code: decodeURIComponent(route.query.unique_item_code),
        asin: '',
        item_url: '',
        sales: 0
      })
      if (isAll.value) {
        getDailyResult()
      }
    }
    getItemsAsin()
    // 改变tab
    watch(
      () => route.query.asin,
      () => {
        if (route.path.indexOf('/item/asinTrend') > -1) {
          // 防止页面跳转到新页面时还监听
          if (!route.query.asin) {
            isAll.value = true
            getDailyResult()
          } else {
            isAll.value = false
          }
          conditionState.unique_item_code = decodeURIComponent(
            route.query?.unique_item_code
          )
          getItemDetail()
          getMonthlyTrendSales()
          getAmazonSales()
        }
      }
    )
    /** 获取数据 */
    const isLoadingDailySales = ref(true)
    const isLoadingPriceTransition = ref(true)
    const isLoadingSales = ref(true)
    /** 获取组的日次数据 */
    const getDailyResult = async () => {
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
    }
    const monthRange = getLocal('shop-dateRange').monthRange
    const monthlyConditionState = reactive({
      market: 'amazon',
      date_type: 'month',
      unique_item_code: conditionState.unique_item_code,
      startDate: monthRange.start,
      endDate: monthRange.end,
      options: getMonthsInRange(monthRange.start, monthRange.end)
    })
    const isLoadingMonthlySales = ref(true)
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
    const getAmazonSales = async () => {
      isLoadingSales.value = true
      const params = {
        unique_item_code: conditionState.unique_item_code,
        is_asin_group: isAll.value ? 1 : 0
      }
      const { data } = await getAmazonShopSales(params)
      resultState.seller = data.data
      isLoadingSales.value = false
    }
    getMonthlyTrendSales()
    getAmazonSales()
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
        return [element.date, Number(element.sales)]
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
    const downloadSeller = async (option) => {
      const outputData = await sellerData()
      if (option === 'csv') {
        downloadCsv(outputData)
      } else {
        downloadExcel(outputData)
      }
    }
    const sellerData = async () => {
      const header = [
        '店舗asin',
        '店舗URL',
        '価格',
        'ショップ名',
        '最近7日売上指数（千円）',
        '最近14日売上指数（千円）',
        '最近30日売上指数（千円）'
      ]
      const content = resultState.seller.list.map((element) => {
        return [
          element.shop_asin,
          element.shop_url,
          element.last_30_price,
          element.shop_title,
          element.last_7_sales,
          element.last_14_sales,
          element.last_30_sales
        ]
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
      downloadMonth
    }
  }
}
</script>
