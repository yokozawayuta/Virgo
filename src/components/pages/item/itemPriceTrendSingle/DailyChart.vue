<template>
  <ChartFrame :chartId="chartId" @resize="chartResize" @download="download">
    <template #title>
      <font-awesome-icon :icon="['fas', 'chart-line']" class="b-mr-10" />
      {{ $t('$scale_bar4') }}
    </template>
    <template #content>
      <SalesChart
        :resultState="resultState"
        ref="salesChart"
        v-if="isFinished"
      />
      <PriceChart
        :resultState="resultState"
        ref="priceChart"
        v-if="isFinished"
      />
      <RankingChart
        :resultState="resultState"
        ref="rankingChart"
        v-if="isFinished"
      />
    </template>
    <template #btns>
      <div class="q-mr-xs" v-if="!getAllAuthPro('CsvDownloadForbidden')">
        <NButton colorType="white" class="btn" @click.stop="download('xls')">
          <q-icon class="fas fa-download q-mr-xs"></q-icon>
          XLS DL
        </NButton>
      </div>
      <div class="q-mr-md" v-if="!getAllAuthPro('CsvDownloadForbidden')">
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
import { useRoute } from 'vue-router'

import * as echarts from 'echarts'

import store from 'src/store/index.js'

import ChartFrame from 'src/components/ChartFrame.vue'
import NButton from 'src/components/NButton.vue'

import PriceChart from './PriceChart.vue'
import RankingChart from './RankingChart.vue'
import SalesChart from './SalesChart.vue'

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
    const resultState = reactive(props.resultState)
    const route = useRoute()
    const salesChart = ref(null)
    const isFinished = ref(false)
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
      if (isFinished.value) {
        salesChart.value.resize()
        priceChart.value.resize()
        rankingChart.value.resize()
      }
    }

    const getAllAuthPro = (auth) => {
      return store.getters['example/getAllAuthPro']
    }

    onMounted(() => {
      isFinished.value = false
      isFinished.value = true
      watch(
        resultState,
        () => {
          if (route.query.asin) {
            nextTick(() => {
              if (salesChart.value.getMyChart()) {
                salesChart.value.getMyChart().group = group
              }
              if (priceChart.value.getMyChart()) {
                priceChart.value.getMyChart().group = group
              }
              if (rankingChart.value.getMyChart()) {
                rankingChart.value.getMyChart().group = group
                echarts.connect(group)
              }
            })
          }
        },
        {
          deep: true
        }
      )
    })

    return {
      chartId,
      download,
      chartResize,
      salesChart,
      priceChart,
      rankingChart,
      getAllAuthPro,
      isFinished
    }
  }
})
</script>
