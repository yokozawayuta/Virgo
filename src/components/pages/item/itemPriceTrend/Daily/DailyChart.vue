<template>
  <SalesChart :resultState="resultState" ref="salesChart" />
  <PriceChart :resultState="resultState" ref="priceChart" />
</template>

<script>
import { defineComponent, onMounted, watch, nextTick, reactive, ref } from 'vue'

import * as echarts from 'echarts'

import PriceChart from 'src/components/pages/item/itemPriceTrend/Daily/Chart/PriceChart.vue'
import SalesChart from 'src/components/pages/item/itemPriceTrend/Daily/Chart/SalesChart.vue'

export default defineComponent({
  components: {
    SalesChart,
    PriceChart
  },
  emits: ['download'],
  props: {
    isLoading: {
      type: Boolean,
      require: true
    },
    showingType: {
      require: true
    },
    resultState: {
      require: true
    }
  },
  setup(props, { emit }) {
    const group = 'group-item-price-trend-single'
    const ids = ['price-trend-line-chart', 'sales-trend-line-chart']
    const resultState = reactive(props.resultState)

    const salesChart = ref(null)
    const priceChart = ref(null)
    const rankingChart = ref(null)

    const download = (type) => {
      const params = {
        type,
        isDay: true
      }
      emit('download', params)
    }

    const chartResize = () => {
      salesChart.value.resize()
      priceChart.value.resize()
      rankingChart.value.resize()
    }

    onMounted(() => {
      watch(resultState, () => {
        nextTick(() => {
          ids.forEach((id) => {
            const elem = document.getElementById(id)
            if (elem) {
              echarts.init(elem).group = group
            }
          })
          echarts.connect(group)
        })
      })
    })

    return {
      download,
      chartResize,
      salesChart,
      priceChart,
      rankingChart
    }
  }
})
</script>
