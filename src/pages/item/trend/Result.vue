<template>
  <ResultFrame>
    <ChartFrame :chartId="mainChartId" :resize="resize">
      <template #title>
        <q-icon name="fas fa-list"></q-icon>
        棒グラフ
      </template>
      <template #content>
        <div v-loading="isLoading">
          <SalesChart
            :chartId="mainChartId"
            :resultState=resultState />
          <RankingChart
            :chartId="mainChartId"
            :resultState=resultState />
        </div>
      </template>
    </ChartFrame>
    <ItemList
      :resultState=resultState
      :isLoading=isLoading />
  </ResultFrame>
</template>

<script>
import { computed, defineComponent } from 'vue'
import { useChart } from 'src/util/chart.js'
import ResultFrame from 'src/components/ResultFrame'
import ChartFrame from 'src/components/ChartFrame.vue'

import ItemList from './ItemList.vue'
import SalesChart from './SalesChart.vue'
import RankingChart from './RankingChart.vue'

export default defineComponent({
  components: {
    ResultFrame,
    ChartFrame,
    ItemList,
    SalesChart,
    RankingChart
  },
  props: {
    isLoading: {
      type: Boolean
    },
    reportType: {
      type: Number
    },
    resultState: {
      require: true
    }
  },
  setup(props, { emit }) {
    const isShowData = true
    const mainChartId = computed(() => `trend-result-${props.reportType}`)
    const {
      getMyChart,
      // mergeOption,
      getOption,
      // setOption,
      // init: init,
      resize
    } = useChart({
      type: 'bar',
      id: mainChartId.value
    })

    const salesChart = getMyChart()
    const salesOption = getOption()
    return {
      isShowData,
      mainChartId,
      salesChart,
      salesOption,
      resize
    }
  }
})
</script>

<style>
</style>
