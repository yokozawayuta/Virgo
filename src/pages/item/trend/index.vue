<template>
  <div class="item">
    <BannerLayout>
      <Suspense>
        <ItemBreadCrumb :current-bread-crumb="currentBreadCrumb" />
        <template #fallback>
          <p style="margin: 0; padding: 26px 0">Loading...</p>
        </template>
      </Suspense>
    </BannerLayout>

    <Calculation
      :market="market"
      :syncLocal="true"
      @change="windowReload"
      classType="save-to-local-type"
    ></Calculation>
    <div class="b-flex">
      <a
        class="stat-tab link"
        @click.prevent="linkTo('itemList', $event)"
        :href="url1"
      >
        <span>
          <font-awesome-icon :icon="['fas', 'rectangle-list']" />
          {{ $t('$itemAll') }}
        </span>
      </a>
      <a
        class="stat-tab stat-tab-active"
        @click.prevent="linkTo('trend', $event)"
        :href="url2"
      >
        <span>
          <font-awesome-icon :icon="['fas', 'chart-bar']" />
          {{ $t('$trendItem') }}
        </span>
      </a>
      <a
        v-if="market !== 'amazon'"
        class="stat-tab link"
        @click.prevent="linkTo('track', $event)"
        :href="url3"
      >
        <span>
          <font-awesome-icon :icon="['fas', 'eye']" />
          {{ $t('$trackItem') }}
        </span>
      </a>
    </div>
    <div class="main-box">
      <AmazonCondition
        v-if="initialMarket == 'amazon'"
        icon="fas fa-sliders-h"
        :conditionState="conditionState"
        @update-start-month="updateStartMonth"
        @update-end-month="updateEndMonth"
        @update-report-type="updateReportType"
        @get-result="getResult"
        :passValidate="passValidate"
        ref="amazonConditionRef"
      />
      <Condition
        v-else
        icon="fas fa-sliders-h"
        :conditionState="conditionState"
        @update-start-month="updateStartMonth"
        @update-end-month="updateEndMonth"
        @update-start-date="updateStartDate"
        @update-end-date="updateEndDate"
        @update-report-type="updateReportType"
        @get-result="getResult"
        :passValidate="passValidate"
        ref="conditionRef"
      />
      <AmazonResult
        v-if="initialMarket == 'amazon'"
        :isLoading="isLoading"
        :reportType="showingType"
        :resultState="resultState"
        @get-result="changeTab"
        @download="handleDownload"
      />
      <Result
        v-else
        :isLoading="isLoading"
        :reportType="showingType"
        :resultState="resultState"
        @download="handleDownload"
      />
    </div>
  </div>
</template>
<script>
import {
  defineComponent,
  ref,
  reactive,
  onMounted,
  toRefs,
  nextTick,
  watch,
  computed
} from 'vue'
import { useRoute, useRouter } from 'vue-router'

import { getCatalogTrend } from '@/api/item'
import { getDateRange as getDateRangeApi } from '@/api/stat.js'
import { $t } from '@/boot/i18n'
import Calculation from '@/components/Calculation'
import ItemBreadCrumb from '@/components/pages/item/breadCrumb/ItemBreadCrumb.vue'
import AmazonCondition from '@/components/pages/item/trend/AmazonCondition.vue'
import AmazonResult from '@/components/pages/item/trend/AmazonResult.vue'
import Condition from '@/components/pages/item/trend/Condition.vue'
import Result from '@/components/pages/item/trend/Result.vue'
import BannerLayout from '@/layouts/BannerLayout.vue'
import { initDate } from '@/pages/shop/commonJs/date'
import { getLocal } from '@/pages/shop/list/compare/compare'
import store from '@/store/index.js'
import {
  downloadCsv,
  downloadExcel,
  getMonthsInRange,
  numFormat
} from '@/util/'

export default defineComponent({
  components: {
    ItemBreadCrumb,
    Condition,
    AmazonCondition,
    AmazonResult,
    Result,
    Calculation,
    BannerLayout
  },
  inheritAttrs: false,
  setup() {
    const route = useRoute()
    const router = useRouter()

    const catalogId = ref(route.query?.catalogId)

    const catalogTitle = ref(history.state?.catalogTitle)

    const initialMarket = route.query?.Cpage || 'rakuten'

    const resultState = ref([])

    const isLoading = ref(true)
    const isOld = true

    const OtherPeriod = computed(() =>
      store.getters['example/getAllAuth']('OtherPeriod')
    )

    const lastMax = () => {
      if (OtherPeriod.value) {
        return 13
      } else {
        return 5
      }
    }

    const setInitialMonth = () => {
      const monthRange = getLocal(initialMarket + 'shop-dateRange').monthRange
      conditionState.monthOption = getMonthsInRange(
        monthRange.start,
        monthRange.end
      )
      conditionState.startMonth =
        conditionState.monthOption[
          conditionState.monthOption.length - 1 > lastMax()
            ? conditionState.monthOption.length - lastMax()
            : 0
        ]
      conditionState.endMonth =
        conditionState.monthOption[conditionState.monthOption.length - 1]
    }

    const setInitialDate = () => {
      const { dateStart, dateEnd } = initDate()
      conditionState.startDate = dateStart
      conditionState.endDate = dateEnd
    }

    const conditionState = reactive({
      endMonth: '',
      endDate: '',
      market: initialMarket,
      reportType: initialMarket === 'amazon' ? 1 : 2,
      startDate: '',
      startMonth: '',
      monthOption: [],
      passValidate: true,
      url1: '',
      url2: '',
      url3: ''
    })

    const showingType = ref(initialMarket === 'amazon' ? 1 : 2)

    const getMonthOptions = async () => {
      const fourteenMonthsAgo = new Date()
      fourteenMonthsAgo.setMonth(fourteenMonthsAgo.getMonth() - lastMax())
      try {
        if (!localStorage.getItem(initialMarket + 'shop-dateRange')) {
          const { data } = await getDateRangeApi({
            market: initialMarket
          })
          const { startMonth, endMonth } = data.data
          const endMonthDate = new Date(endMonth)
          if (new Date(startMonth) < fourteenMonthsAgo) {
            const startMonthDate = fourteenMonthsAgo
            conditionState.monthOption = getMonthsInRange(
              startMonthDate,
              endMonthDate
            )
          } else {
            const startMonthDate = new Date(startMonth)
            conditionState.monthOption = getMonthsInRange(
              startMonthDate,
              endMonthDate
            )
          }
        } else {
          const { start, end } = getLocal(
            initialMarket + 'shop-dateRange'
          ).monthRange
          const endMonthDate = new Date(end)
          if (new Date(start) < fourteenMonthsAgo) {
            const startMonthDate = fourteenMonthsAgo
            conditionState.monthOption = getMonthsInRange(
              startMonthDate,
              endMonthDate
            )
          } else {
            const startMonthDate = new Date(start)
            conditionState.monthOption = getMonthsInRange(
              startMonthDate,
              endMonthDate
            )
          }
        }
      } catch (e) {
        //
      }
    }

    if (!catalogId.value) {
      router.push('catalogList')
    }
    conditionState.url1 = `${process.env.BASEURL}/v/item/itemList?Cpage=${initialMarket}&catalogId=${catalogId.value}`
    conditionState.url2 = `${process.env.BASEURL}/v/item/trend?Cpage=${initialMarket}&catalogId=${catalogId.value}`
    conditionState.url3 = `${process.env.BASEURL}/v/item/track?Cpage=${initialMarket}&catalogId=${catalogId.value}`
    const linkTo = (name, $event) => {
      if ($event.ctrlKey || $event.metaKey) {
        window.open(
          name === 'trend'
            ? conditionState.url2
            : name === 'track'
            ? conditionState.url3
            : conditionState.url1
        )
      } else {
        router.push({
          path: `/item/${name}`,
          state: {
            catalogTitle: catalogTitle.value
          },
          query: {
            Cpage: initialMarket,
            catalogId: catalogId.value
          }
        })
      }
    }

    const updateStartMonth = (month) => {
      conditionState.startMonth = month
    }

    const updateEndMonth = (month) => {
      conditionState.endMonth = month
    }

    const updateStartDate = (date) => {
      conditionState.startDate = date
    }

    const updateEndDate = (date) => {
      conditionState.endDate = date
    }

    const updateReportType = (type) => {
      conditionState.reportType = type
    }
    const isAsinGroup = ref(false)
    const getResult = async (flag) => {
      if (!conditionState.passValidate) {
        return
      }
      isLoading.value = true
      const params = {
        market: conditionState.market,
        catalog_id: catalogId.value,
        date_type: conditionState.reportType === 1 ? 'month' : 'day',
        date_start: conditionState.startDate,
        date_end: conditionState.endDate,
        is_asin_group: isAsinGroup.value && isAsinGroup.value * 1 > 0 ? 1 : 0
      }
      if (conditionState.reportType === 1) {
        params.date_start = conditionState.startMonth
        params.date_end = conditionState.endMonth
      }
      if (initialMarket === 'amazon') {
        params.date_type = 'month'
        params.date_start = conditionState.startMonth
        params.date_end = conditionState.endMonth
      }
      try {
        showingType.value = conditionState.reportType
        const { data } = await getCatalogTrend(params)
        resultState.value = formatter(data.data.list).reverse()
      } catch (e) {
        console.error(e.message)
      }
      isLoading.value = false
    }
    function changeTab(flag) {
      isAsinGroup.value = flag
      getResult()
    }
    function formatter(data) {
      data.forEach((item, index) => {
        item.salesFormatted = item.sales
          ? numFormat((item.sales * 1) / 1000)
          : item.sales
      })
      return data
    }

    const initialSetUp = async () => {
      await getMonthOptions()
      setInitialMonth()
      setInitialDate()
      getResult()
    }

    onMounted(() => {
      initialSetUp()
      if (route.query.Cpage === 'amazon') {
        document.title = $t('$asinAnalysis') + '- Nint'
      }
    })

    const handleDownload = async (type) => {
      if (initialMarket === 'amazon') {
        const header = ['日時', '売上指数（千円）']

        if (type === 'xls') {
          const outputData = resultState.value.reverse().map((element) => {
            return [element.date, Math.round(element.sales / 1000)]
          })

          const resultExcelData = [header, ...outputData]
          downloadExcel(resultExcelData)
        } else {
          const outputData = resultState.value.reverse().map((element) => {
            return [element.date, element.salesFormatted]
          })

          const resultExcelData = [header, ...outputData]
          downloadCsv(resultExcelData)
        }
      } else {
        const header = ['日時', '売上指数（千円）', 'ランク入り商品数']

        if (type === 'xls') {
          const outputData = resultState.value.reverse().map((element) => {
            return [
              element.date,
              Math.round(element.sales / 1000),
              element.hot_item_num
            ]
          })
          const resultExcelData = [header, ...outputData]
          downloadExcel(resultExcelData)
        } else {
          const outputData = resultState.value.reverse().map((element) => {
            return [element.date, element.salesFormatted, element.hot_item_num]
          })
          const resultCsvData = [header, ...outputData]
          downloadCsv(resultCsvData)
        }
      }
      resultState.value.reverse()
    }
    watch(
      () => conditionState.endDate,
      () => {
        validate()
      }
    )
    watch(
      () => conditionState.startDate,
      () => {
        validate()
      }
    )
    const validate = () => {
      nextTick(() => {
        conditionState.passValidate = true
        if (conditionState.startDate && conditionState.endDate) {
          const date1 = new Date(conditionState.startDate)
          const date2 = new Date(conditionState.endDate)
          if (Date.parse(date1) > Date.parse(date2)) {
            conditionState.passValidate = false
          }
        }
      })
    }

    const currentBreadCrumb = ref([{ linkName: $t('$trendItem') }])

    const conditionRef = ref(null)
    const amazonConditionRef = ref(null)
    function windowReload() {
      if (initialMarket === 'rakuten' || initialMarket === 'yahoo') {
        conditionRef.value.submitForm()
      } else {
        amazonConditionRef.value.submitForm()
      }
    }

    return {
      validate,
      isOld,
      catalogId,
      catalogTitle,
      linkTo,
      conditionState,
      resultState,
      isLoading,
      initialMarket,
      showingType,
      updateStartMonth,
      updateEndMonth,
      updateStartDate,
      updateEndDate,
      updateReportType,
      getResult,
      handleDownload,
      ...toRefs(conditionState),
      currentBreadCrumb,
      changeTab,
      windowReload,
      conditionRef,
      amazonConditionRef
    }
  }
})
</script>

<style scoped lang="scss">
.main-box {
  background: white;
  border: 1px solid transparent;
  box-shadow: 0 2px 3px rgb(0 0 0 / 15%);
  margin-bottom: 40px;
  padding: 20px;
}

.tab2 {
  &.active2 {
    background: #fff;
  }

  &.link {
    background: transparent;

    &:hover {
      background: #fff;
    }
  }
}
</style>
