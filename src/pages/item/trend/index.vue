<template>
  <Breadcrumb :catalogTitle="catalogTitle" :catalogId="catalogId"/>
  <div class="b-flex">
    <div class="tab2 link">
      <span @click="linkTo('itemList')">
        <q-icon name="fas fa-cubes"></q-icon>
        {{ $t('$itemAll') }}
      </span>
    </div>
    <div class="tab2 active2">
      <span>
        <q-icon name="fas fa-chart-line"></q-icon>
        {{ $t('$trendItem') }}
      </span>
    </div>
    <div class="tab2 link">
      <span @click="linkTo('itemTrack')">
        <q-icon name="fas fa-cubes"></q-icon>
        {{ $t('$trackItem') }}
      </span>
    </div>
  </div>
  <div class="main-box">
    <Condition
      icon="fas fa-sliders-h"
      :conditionState=conditionState
      @get-date-range="getDateRange"
      @update-start-month="updateStartMonth"
      @update-end-month="updateEndMonth"
      @update-start-date="updateStartDate"
      @update-end-date="updateEndDate"
      @update-report-type="updateReportType"
      @get-result="getResult" />
    <ResultFrame />
  </div>
</template>
<script>
import { defineComponent, ref, reactive } from 'vue'
import Breadcrumb from '../component/Breadcrumb'
import Condition from './Condition'
import ResultFrame from 'src/components/ResultFrame.vue'
import { useRoute, useRouter } from 'vue-router'
import { getDateRange as getDateRangeApi } from 'src/api/stat.js'
import { getMonthsInRange } from 'src/util/date.js'
import { initDate } from 'src/pages/shop/commonJs/date'

export default defineComponent({
  components: {
    Breadcrumb,
    Condition,
    ResultFrame
  },
  setup() {
    const route = useRoute()
    const router = useRouter()
    // 選択されたフォルダのID
    const catalogId = ref(route.query?.catalogId)
    // 選択されたフォルダのタイトル
    const catalogTitle = ref(history.state?.catalogTitle)

    // 選択されているプラットフォーム
    const initialMarket = route.query?.Cpage || 'rakuten'

    // 初期月に関するvalidateした結果を返す
    // FIXME: parameterによる制御を加える
    const setInitialMonth = () => {
      let startMonth = ''
      let endMonth = ''

      if (conditionState.monthOption.length >= 2) {
        startMonth = conditionState.monthOption[conditionState.monthOption.length - 2]
        endMonth = conditionState.monthOption[conditionState.monthOption.length - 1]
      } else {
        startMonth = conditionState.monthOption[0]
        endMonth = conditionState.monthOption[0]
      }

      conditionState.startMonth = startMonth
      conditionState.endMonth = endMonth
    }

    // 初期値に関するvalidate結果を返す
    // FIXME: parameterによる制御を加える
    const setInitialDate = () => {
      const { dateStart, dateEnd } = initDate()
      conditionState.startDate = dateStart
      conditionState.endDate = dateEnd
    }

    const conditionState = reactive({
      endMonth: '',
      endDate: '',
      market: initialMarket,
      reportType: 2,
      startDate: '',
      startMonth: '',
      monthOption: []
    })

    const getMonthOptions = async () => {
      try {
        const { data } = await getDateRangeApi({
          market: 'rakuten'
        })
        const { code } = data
        if (code !== 20000) {
          // FIXME: error処理をかく
        }
        const { startMonth, endMonth } = data.data
        const startMonthDate = new Date(startMonth)
        const endMonthDate = new Date(endMonth)
        conditionState.monthOption = getMonthsInRange(startMonthDate, endMonthDate)
      } catch (e) {
        // FIXME: error処理をかく
      }
    }

    const initialSetUp = async () => {
      // まずは取得できる日付の範囲を取得
      await getMonthOptions()
      setInitialMonth()
      setInitialDate()
    }

    initialSetUp()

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
    // FIXME: 通信処理をかく
    const getResult = async () => {
      console.log(conditionState)
    }

    return {
      catalogId,
      catalogTitle,
      linkTo,
      conditionState,
      updateStartMonth,
      updateEndMonth,
      updateStartDate,
      updateEndDate,
      updateReportType,
      getResult
    }
  }
})
</script>

<style scoped lang="scss">
.main-box {
  border: 1px solid transparent;
  padding: 0 20px 20px;
  background: white;
  box-shadow: 0 2px 3px rgb(0 0 0 / 15%);
}
</style>
