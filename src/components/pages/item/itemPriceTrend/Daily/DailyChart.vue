<template>
  <SalesChart
    v-loading2="isLoadingDailySales"
    :resultState="resultState"
    ref="salesChart"
    :chartResize="chartResize"
    @download="download"
  />
  <PriceChart
    v-loading2="isLoadingPriceTransition"
    :resultState="resultState"
    ref="priceChart"
    :chartResize="chartResize"
    @download="priceDownload"
    :key="chartKey"
  />
</template>

<script>
import { defineComponent, ref, watch } from 'vue'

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
    showingType: { require: 1 },
    isLoadingDailySales: {
      require: true,
      type: Boolean
    },
    isLoadingPriceTransition: {
      require: true,
      type: Boolean
    }
  },
  setup(props, { emit }) {
    const salesChart = ref(null)
    const priceChart = ref(null)

    const download = (type) => {
      const option = {
        type,
        isPrice: false
      }
      emit('download', option)
    }

    const priceDownload = (type) => {
      const option = {
        type,
        isPrice: true
      }
      emit('download', option)
    }

    const chartResize = () => {
      salesChart.value.resize()
      priceChart.value.resize()
    }

    const chartKey = ref(0)
    watch(
      () => props.isLoadingPriceTransition,
      (val) => {
        if (!val) {
          chartKey.value++
        }
      }
    )
    return {
      download,
      priceDownload,
      chartResize,
      salesChart,
      priceChart,
      chartKey
    }
  }
})
</script>
