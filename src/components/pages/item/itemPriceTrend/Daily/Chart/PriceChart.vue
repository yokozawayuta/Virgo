<template>
  <ChartFrame id="daily-price-chart" @resize="chartResize" @download="download">
    <template #title>
      <q-icon name="fas fa-list"></q-icon>
      {{ $t('$price2') }}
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
import { numFormat } from 'src/util'
import { useChart } from 'src/util/chart.js'

import ChartFrame from 'src/components/ChartFrame.vue'
import NButton from 'src/components/NButton.vue'

export default defineComponent({
  components: {
    ChartFrame,
    NButton
  },
  emits: ['download'],
  props: {
    resultState: { require: true },
    chartResize: { require: true }
  },
  setup(props, { emit }) {
    const state = reactive(props.resultState)

    const { mergeOption, drawChart, getOption, setOption, resize } = useChart({
      type: 'line',
      id: 'price-trend-line-chart'
    })
    const tooltipHtml = (data) => {
      const tooltipBody = data
        .map((item) => {
          return `
                      <div>
                        <span class="tooltip-series-name" style="color:${
                          item.color
                        };">
                          ${item.marker}${item.seriesName}:
                        </span>
                        <span>${numFormat(item.value)}</span>
                      </div>
                    `
        })
        .join('')
      return `
        <div class="tooltip">
          <div class="tooltip-box">
            <div class="tooltip-box">
              <div class="tooltip-header">${data[0].axisValueLabel}</div>
              <div class="tooltip-body">
                ${tooltipBody}
              </div>
            </div>
          </div>
        </div>`
    }

    const option = {
      title: {
        text: '',
        left: 'center'
      },
      grid: {
        top: '40px',
        left: '30px',
        bottom: '30px',
        height: '70%'
      },
      legend: {
        show: true,
        bottom: '0'
      },
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'shadow'
        },
        backgroundColor: 'rgba(255 255 255 / 0.95)',
        borderColor: 'rgba(255 255 255 / 0.95)',
        formatter: tooltipHtml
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
          overflow: 'truncate',
          formatter: function (value) {
            // 1000以上の場合は"k"単位で表示
            return value >= 1000 ? `${(value / 1000).toFixed(0)}k` : value
          }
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
      if (!state.prices?.list?.length) return

      const series = state.prices.list?.map((item) => ({
        name: item.asin,
        data: item.price.map((price) => price.value)
      }))

      updatedOption.series = series

      updatedOption.xAxis.data = state.prices.dates || []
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

    const download = (type) => emit('download', type)

    const getAllAuthPro = (auth) => store.getters['example/getAllAuthPro'](auth)

    return {
      download,
      getAllAuthPro,
      resize
    }
  }
})
</script>

<style scoped lang="scss">
#daily-price-chart {
  margin: 10px auto;
}

:deep(.tooltip) {
  font-size: 12px;

  .tooltip-header {
    font-size: 14px;
  }

  .tooltip-body {
    div {
      line-height: 1.2;
    }

    .tooltip-series-name {
      font-weight: bold;
    }
  }
}
</style>
