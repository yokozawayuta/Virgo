<template>
  <ChartFrame :chartId="chartId" @resize="chartResize" @download="download">
    <template #title>
      <q-icon name="fas fa-list"></q-icon>
      {{ $t('$scale_bar4') }}
    </template>
    <template #content>
      <div v-loading="isLoading">
        <SalesChart :resultState="resultState" ref="salesChart" />
        <PriceChart :resultState="resultState" ref="priceChart" />
        <RankingChart :resultState="resultState" ref="rankingChart" />
      </div>
    </template>
    <template #btns>
      <div class="q-mr-xs" v-if="getAllAuthPro('CsvDownload')">
        <NButton colorType="white" class="btn" @click.stop="download('xls')">
          <q-icon class="fas fa-download q-mr-xs"></q-icon>
          XLS DL
        </NButton>
      </div>
      <div class="q-mr-md" v-if="getAllAuthPro('CsvDownload')">
        <NButton colorType="white" class="btn" @click.stop="download('csv')">
          <q-icon class="fas fa-download q-mr-xs"></q-icon>
          CSV DL
        </NButton>
      </div>
    </template>
  </ChartFrame>
</template>

<script>
import { defineComponent, onMounted, watch, nextTick, reactive, ref } from 'vue'

import * as echarts from 'echarts'

import store from 'src/store/index.js'

import ChartFrame from 'src/components/ChartFrame.vue'
import NButton from 'src/components/NButton.vue'
import PriceChart from 'src/components/pages/item/itemPriceTrend/Daily/Chart/PriceChart.vue'
import RankingChart from 'src/components/pages/item/itemPriceTrend/Daily/Chart/RankingChart.vue'
import SalesChart from 'src/components/pages/item/itemPriceTrend/Daily/Chart/SalesChart.vue'

export default defineComponent({
  components: {
    ChartFrame,
    SalesChart,
    RankingChart,
    PriceChart,
    NButton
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
    const chartId = 'daily-asin-trend-chart'
    const group = 'group-item-price-trend-single'
    const ids = [
      'price-trend-line-chart',
      'ranking-trend-line-chart',
      'sales-trend-line-chart'
    ]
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

    const getAllAuthPro = (auth) => {
      return store.getters['example/getAllAuthPro']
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
      chartId,
      download,
      chartResize,
      salesChart,
      priceChart,
      rankingChart,
      getAllAuthPro
    }
  }
})
</script>
