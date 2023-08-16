<template>
  <div class="item">
    <ItemBreadcrumbOld
      :catalogTitle="catalogTitle"
      :catalogId="catalogId"
      v-if="isOld"
    />
    <Suspense v-else>
      <ItemBreadCrumb :current-bread-crumb="currentBreadCrumb" />
      <template #fallback>
        <p style="padding: 0 26px">Loading...</p>
      </template>
    </Suspense>
    <div class="b-flex">
      <div class="stat-tab link" @click="linkTo('itemList')">
        <span>
          <q-icon name="fas fa-cubes"></q-icon>
          {{ $t('$itemAll') }}
        </span>
      </div>
      <div class="stat-tab stat-tab-active">
        <span>
          <q-icon name="fas fa-chart-line"></q-icon>
          {{ $t('$trendItem') }}
        </span>
      </div>
      <div
        v-if="market !== 'amazon'"
        class="stat-tab link"
        @click="linkTo('track')"
      >
        <span>
          <q-icon name="fa fa-fw fa-eye"></q-icon>
          {{ $t('$trackItem') }}
        </span>
      </div>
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
      />
      <AmazonResult
        v-if="initialMarket == 'amazon'"
        :isLoading="isLoading"
        :reportType="showingType"
        :resultState="resultState"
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

import { getCatalogTrend } from 'src/api/item'
import { getDateRange as getDateRangeApi } from 'src/api/stat.js'
import { $t } from 'src/boot/i18n'
import store from 'src/store/index.js'
import {
  downloadCsv,
  downloadExcel,
  getMonthsInRange,
  numFormat
} from 'src/util/'

import { ItemBreadcrumbOld, ItemBreadCrumb } from 'src/components/pages/item/'
import AmazonCondition from 'src/components/pages/item/trend/AmazonCondition.vue'
import AmazonResult from 'src/components/pages/item/trend/AmazonResult.vue'
import Condition from 'src/components/pages/item/trend/Condition.vue'
import Result from 'src/components/pages/item/trend/Result.vue'

import { initDate } from 'src/pages/shop/commonJs/date'

export default defineComponent({
  components: {
    ItemBreadcrumbOld,
    ItemBreadCrumb,
    Condition,
    AmazonCondition,
    AmazonResult,
    Result
  },
  inheritAttrs: false,
  setup() {
    const route = useRoute()
    const router = useRouter()
    // 選択されたフォルダのID
    const catalogId = ref(route.query?.catalogId)
    // 選択されたフォルダのタイトル
    const catalogTitle = ref(history.state?.catalogTitle)

    // 選択されているプラットフォーム
    const initialMarket = route.query?.Cpage || 'rakuten'

    // 検索結果の保持
    const resultState = ref([])

    // 検索結果のloading
    const isLoading = ref(true)

    const isOld = true

    // OtherPeriod 過去14ヶ月分を表示
    const OtherPeriod = computed(() =>
      store.getters['example/getAllAuthPro']('OtherPeriod')
    )
    const lastMax = () => {
      if (OtherPeriod.value) {
        return 13
      } else {
        return 5
      }
    }
    // 初期月に関するvalidateした結果を返す
    // parameter not support
    const setInitialMonth = () => {
      let startMonth = ''
      let endMonth = ''

      if (conditionState.monthOption.length >= 2) {
        startMonth =
          conditionState.monthOption[
            conditionState.monthOption.length - (lastMax() + 1)
          ]
        endMonth =
          conditionState.monthOption[conditionState.monthOption.length - 1]
      } else {
        startMonth = conditionState.monthOption[0]
        endMonth = conditionState.monthOption[0]
      }

      conditionState.startMonth = startMonth
      conditionState.endMonth = endMonth
    }

    // 初期値に関するvalidate結果を返す
    // parameter not support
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
      passValidate: true
    })

    const showingType = ref(initialMarket === 'amazon' ? 1 : 2)

    const getMonthOptions = async () => {
      const fourteenMonthsAgo = new Date()
      fourteenMonthsAgo.setMonth(fourteenMonthsAgo.getMonth() - lastMax())
      try {
        const { data } = await getDateRangeApi({
          market: 'rakuten'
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
      } catch (e) {
        //
      }
    }

    // parameterにcagalobIdがなければフォルダ一覧ページに戻す
    // PROBLEME: path
    // そもそもpathがおかしい問題あり
    // 本来はtrend/{catalogId}とする
    // →catalogIDgaないと成立しないページだから
    if (!catalogId.value) {
      router.push('catalogList')
    }

    // 各Tabへの遷移
    const linkTo = (name) => {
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

    // 開始月を選択
    const updateStartMonth = (month) => {
      conditionState.startMonth = month
    }

    // 終了月を選択
    const updateEndMonth = (month) => {
      conditionState.endMonth = month
    }

    // 開始日を選択
    const updateStartDate = (date) => {
      conditionState.startDate = date
    }

    // 終了日を選択
    const updateEndDate = (date) => {
      conditionState.endDate = date
    }

    // レポートのタイプを変更
    const updateReportType = (type) => {
      conditionState.reportType = type
    }

    // 通信で結果を取得
    const getResult = async () => {
      if (!conditionState.passValidate) {
        return
      }
      // 検索を行うときはisLiadingをtrueにすることでloding画面を出す
      isLoading.value = true

      const params = {
        market: conditionState.market,
        catalog_id: catalogId.value,
        date_type: conditionState.reportType === 1 ? 'month' : 'day',
        date_start: conditionState.startDate,
        date_end: conditionState.endDate
      }
      if (conditionState.reportType === 1) {
        params.date_start = conditionState.startMonth
        params.date_end = conditionState.endMonth
      }
      // amazonの場合は常にmonth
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
        console.log(e)
      }
      isLoading.value = false
    }

    function formatter(data) {
      data.forEach((item, index) => {
        item.salesFormatted = item.sales
          ? numFormat((item.sales * 1) / 1000)
          : item.sales
      })
      return data
    }

    // pageを開いた時に一回だけ走る処理
    const initialSetUp = async () => {
      // まずは取得できる日付の範囲を取得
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
      ...toRefs(conditionState)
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
  padding: 0 20px 20px;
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
