<template>
  <ResultFrame>
    <ChartFrame chartId="mainTrendChartId" :resize="resize">
      <template #title>
        <q-icon name="fas fa-list"></q-icon>
        {{ $t('$scale_bar4') }}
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
    const mainChartId = computed(() => `trend-result-${props.reportType}`)
    const {
      resize
    } = useChart({
      type: 'bar',
      id: 'mainTrendChartId'
    })
    return {
      mainChartId,
      resize
    }
  }
})
</script>

<style>
</style>
