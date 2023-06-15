<template>
  <ChartFrame :chartId="chartId" @resize="resize">
    <template #title>
      <q-icon name="fas fa-list"></q-icon>
      {{ $t('$scale_bar4') }}
    </template>
    <template #content>
      <div v-loading="isLoading">
        <SalesChart :resultState="resultState" />
        <PriceChart :resultState="resultState" />
        <RankingChart :resultState="resultState" />
      </div>
    </template>
  </ChartFrame>
</template>

<script>
import { defineComponent, onMounted, watch, nextTick, reactive } from 'vue'

import * as echarts from 'echarts'

import { useChart } from 'src/util/chart'

import ChartFrame from 'src/components/ChartFrame.vue'

import PriceChart from './PriceChart.vue'
import RankingChart from './RankingChart.vue'
import SalesChart from './SalesChart.vue'

export default defineComponent({
  components: {
    ChartFrame,
    SalesChart,
    RankingChart,
    PriceChart
  },
  props: {
    isLoading: {
      type: Boolean,
      require: true
    },
    resultState: {
      require: true
    }
  },
  setup(props, { emits }) {
    const chartId = 'daily-asin-trend-chart'
    const group = 'group-item-price-trend-single'
    const ids = [
      'price-trend-line-chart',
      'ranking-trend-line-chart',
      'sales-trend-line-chart'
    ]
    const resultState = reactive(props.resultState)

    const { resize } = useChart({
      id: chartId
    })

    onMounted(() => {
      watch(resultState, () => {
        nextTick(() => {
          ids.forEach((id) => {
            const elem = document.getElementById(id)
            echarts.init(elem).group = group
          })
          echarts.connect(group)
        })
      })
    })

    return {
      chartId,
      resize
    }
  }
})
</script>
