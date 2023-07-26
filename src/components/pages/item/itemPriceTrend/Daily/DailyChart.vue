<template>
  <SalesChart
    :resultState="resultState"
    ref="salesChart"
    :chartResize="chartResize"
    @download="download"
  />
  <PriceChart
    :resultState="resultState"
    ref="priceChart"
    :chartResize="chartResize"
    @download="download"
  />
</template>

<script>
import { defineComponent, ref } from 'vue'

import PriceChart from 'src/components/pages/item/itemPriceTrend/Daily/Chart/PriceChart.vue'
import SalesChart from 'src/components/pages/item/itemPriceTrend/Daily/Chart/SalesChart.vue'

export default defineComponent({
  components: {
    SalesChart,
    PriceChart
  },
  emits: ['download'],
  props: {
    resultState: { require: true },
    showingType: { require: 1 }
  },
  setup(props, { emit }) {
    const salesChart = ref(null)
    const priceChart = ref(null)

    const download = (type) => emit('download', { type })

    const chartResize = () => {
      salesChart.value.resize()
      priceChart.value.resize()
    }

    return {
      download,
      chartResize,
      salesChart,
      priceChart
    }
  }
})
</script>
