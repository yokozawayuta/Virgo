<template>
  <div>
    <ItemPriceTrendBreadCrumb :current-bread-crumb="currentBreadCrumb" />

    <ItemPriceTrendTab :listOfAsin="asinTab" @changeAsin="changeAsin">
      <div class="main-box item">
        <Condition
          :isAll="isAll"
          :top10Asin="top10Asin"
          :listOfAsin="listOfAsin"
          :conditionState="conditionState"
          @get-result="getDailyResult"
        />
      </div>
    </ItemPriceTrendTab>
  </div>
</template>
<script>
import { reactive, ref } from 'vue'
import { useRoute } from 'vue-router'

import {
  getItemTrendDetail,
  getRelationAsins,
  getItemsTrendPrice
} from 'src/api/item.js'
import { $t } from 'src/boot/i18n'
import { getMonthsInRange } from 'src/util/date.js'

import ItemPriceTrendBreadCrumb from 'src/components/pages/item/breadCrumb/ItemPriceTrendBreadCrumb.vue'
import Condition from 'src/components/pages/item/itemPriceTrend/Condition.vue'
import ItemPriceTrendTab from 'src/components/pages/item/tab/ItemPriceTrendTab.vue'

import { initDate } from 'src/pages/shop/commonJs/date'

import { getLocal } from '../shop/list/compare/compare'
export default {
  components: {
    ItemPriceTrendBreadCrumb,
    ItemPriceTrendTab,
    Condition
  },

  provides: ['trendSalesApiGetDone'],
  setup(props, { emit }) {
    const currentBreadCrumb = ref([])
    const route = useRoute()
    const isAll = ref(false) // 判断是全体 还是子asin
    if (route.query.asin) {
      isAll.value = false
    }
    const { dateStart, dateEnd } = initDate('amazon')
    const conditionState = reactive({
      market: 'amazon',
      date_type: 'day',
      reportType: 1,
      unique_item_code: [route.query?.unique_item_code],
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
    // 获取面包屑
    const getItemDetail = async () => {
      if (history.state?.item_title) {
        currentBreadCrumb.value = [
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
        }
      }
    }
    getItemDetail()

    // 获取tab
    const asinTab = ref([])
    const top10Asin = ref([])
    const listOfAsin = ref([])

    const monthlyConditionState = reactive({
      market: 'amazon',
      date_type: 'month',
      unique_item_code: [route.query?.unique_item_code],
      startDate: getLocal('shop-dateRange').monthRange.start,
      endDate: getLocal('shop-dateRange').monthRange.end,
      options: getMonthsInRange(
        getLocal('shop-dateRange').monthRange.start,
        getLocal('shop-dateRange').monthRange.end
      )
    })
    const resultState = reactive({
      sales: [], // 日次销售额数据
      prices: [], // 日次价格数据
      minPrices: [], // 日次最低价格
      monthly: [], // 月销售额数据
      categoryRanks: [], // 日次类目排行数据
      item_title: '', // echarts 显示的商品名
      seller: [] // 出品者売上
    })

    // 获取子asin
    const getItemsAsin = async () => {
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
      let flag = true
      asinTab.value.forEach((item, index) => {
        if (item.asin === route.query.asin) {
          asinTab.value.unshift(asinTab.value.splice(index, 1)[0])
          flag = false
        }
      })
      if (flag) {
        listOfAsin.value.forEach((item) => {
          if (item.asin === route.query.asin) {
            asinTab.value.push(item)
          }
        })
      }
      asinTab.value.unshift({
        unique_item_code: decodeURIComponent(route.query.unique_item_code),
        asin: 'ASIN全体',
        item_url: '',
        sales: 0
      })
      const uicList = [...data.top10, ...data.top11_20].map(
        (item) => item.unique_item_code
      )
      const trendPriceParams = {
        market: 'amazon',
        unique_item_codes: uicList,
        date_start: conditionState.startDate,
        date_end: conditionState.endDate
      }

      const { data: res } = await getItemsTrendPrice(trendPriceParams)
      resultState.prices = res.data
    }
    getItemsAsin()
    // 改变tab
    function changeAsin(itemCode, asin) {
      console.log(itemCode, asin)
    }

    return {
      isAll,
      changeAsin,
      conditionState,
      currentBreadCrumb,
      listOfAsin,
      top10Asin,
      asinTab,
      monthlyConditionState
    }
  }
}
</script>
