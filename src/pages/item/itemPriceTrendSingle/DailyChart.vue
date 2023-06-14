<template>
  <ChartFrame :chartId="chartId">
    <template #title>
      <q-icon name="fas fa-list"></q-icon>
      {{ $t('$scale_bar4') }}
    </template>
    <template #content>
      <div v-loading="isLoading">
        <SalesChart :resultState="resultState" />
        <RankingChart :resultState="resultState" />
      </div>
    </template>
  </ChartFrame>
</template>

<script>
import { defineComponent } from 'vue'
import ChartFrame from 'src/components/ChartFrame.vue'
import SalesChart from './SalesChart.vue'
import RankingChart from './RankingChart.vue'

export default defineComponent({
  components: {
    ChartFrame,
    SalesChart,
    RankingChart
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
    const chartId = 'dayly-asin-trend-chart'

    return {
      chartId
    }
  }
})
</script>

<style></style>
