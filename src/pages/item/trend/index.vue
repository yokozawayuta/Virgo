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
    const catalogIdHistory = ref(history.state?.catalogId)
    console.log(catalogId, catalogIdHistory)
    // 選択されたフォルダのタイトル
    const catalogTitle = ref(history.state?.catalogTitle)
    // 選択されているプラットフォーム
    const market = ref(route.query?.Cpage || 'rakuten')

    const conditionState = reactive({
      endMonth: '',
      endDate: '',
      market: 'rakuten',
      reportType: 2,
      startDate: '',
      startMonth: '2023-01-01'
    })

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
          Cpage: market.value,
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
