<template>
  <ChartFrame id="daily-price-chart" @resize="chartResize" @download="download">
    <template #title>
      <q-icon name="fas fa-list"></q-icon>
      {{ $t('$scale_bar4') }}
    </template>
    <template #content>
      <div v-loading="isLoading">
        <div v-loading="isLoading">
          <div class="chart-title">{{ $t('$price2') }}</div>
          <div
            id="price-trend-line-chart"
            :style="{ minHeight: '400px' }"
          ></div>
        </div>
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
import { defineComponent, onMounted, reactive, watch } from 'vue'

import store from 'src/store/index.js'
import { useChart } from 'src/util/chart.js'

import ChartFrame from 'src/components/ChartFrame.vue'
import NButton from 'src/components/NButton.vue'

export default defineComponent({
  components: {
    ChartFrame,
    NButton
  },
  props: {
    resultState: {
      require: true
    }
  },
  setup(props, { emit }) {
    const state = reactive(props.resultState)

    const { mergeOption, drawChart, getOption, setOption, resize } = useChart({
      type: 'line',
      id: 'price-trend-line-chart'
    })
    const option = {
      title: {
        text: '',
        left: 'center'
      },
      grid: {
        top: '40px',
        left: '30px',
        bottom: '30px'
      },
      legend: {
        show: true,
        y: 'bottom'
      },
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'shadow'
        }
      },
      yAxis: {
        data: [],
        position: 'left',
        nameLocation: 'middle',
        splitLine: {
          show: true
        },
        axisLabel: {
          color: '#000',
          fontStyle: 'normal',
          fontWeight: 'normal',
          fontFamily: 'Helvetica',
          fontSize: 11,
          width: 100, // ラベルの幅を60ピクセルに指定
          overflow: 'truncate'
        }
      },
      xAxis: {
        axisLabel: {
          fontSize: 11,
          color: '#000',
          fontStyle: 'normal',
          fontWeight: 'normal',
          fontFamily: 'Helvetica',
          rotate: 30
        }
      },
      series: []
    }

    const updateOption = () => {
      const updatedOption = getOption()

      const priceState = state.prices.map((value) => {
        return value.value
      })
      const minPriceState = state.minPrices.map((value) => {
        return value.value
      })
      const series = [
        {
          name: '価格',
          data: priceState
        },
        {
          name: '最低価格',
          data: minPriceState
        }
      ]

      updatedOption.series = series
      const dateArr = state.sales.map((value) => {
        return value.date
      })
      updatedOption.xAxis.data = dateArr
      const oriOption = getOption()

      mergeOption(updatedOption)
      setOption(oriOption)

      const dom = document.getElementById('price-trend-line-chart')
      drawChart(dom)
    }

    watch(state, (_) => {
      updateOption()
    })

    onMounted(() => {
      mergeOption(option)
      updateOption()
    })

    const getAllAuthPro = (auth) => {
      return store.getters['example/getAllAuthPro']
    }

    return {
      getAllAuthPro,
      resize
    }
  }
})
</script>
