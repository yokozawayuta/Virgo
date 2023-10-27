<template>
  <ChartFrame
    id="daily-price-chart"
    class="q-mt-md"
    @resize="chartResize"
    @download="download"
  >
    <template #title>
      <font-awesome-icon :icon="['fas', 'chart-line']" class="b-mr-10" />
      {{ $t('$price2') }}
    </template>
    <template #content>
      <div class="chart-title">{{ $t('$price2') }}</div>
      <div :id="priceId" :style="{ minHeight: '400px' }"></div>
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
import { defineComponent, onMounted, reactive, nextTick, watch } from 'vue'
import { useRoute } from 'vue-router'

import { $t } from 'src/boot/i18n'
import store from 'src/store/index.js'
import { numFormat } from 'src/util'
import { useChart } from 'src/util/chart.js'
import { formatSalesUnit } from 'src/util/numFormat'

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
    const priceId = 'price-trend-line-chart'
    const state = reactive(props.resultState)
    const route = useRoute()
    const { mergeOption, drawChart, getOption, setOption, resize } = useChart({
      type: 'line',
      id: priceId
    })
    const tooltipHtml = (data) => {
      const tooltipBody = data
        .map((item) => {
          return `
            <tr>
              <td>
                <span class="tooltip-series-name" style="color:${item.color};">
                 ${item.seriesName}:
                </span>
              </td>
              <td style="width:30px;">
                &nbsp;
              </td>
              <td align="right">
                <span style="font-size:12px;">${numFormat(item.value)}円</span>
              </td>
            </tr>
          `
        })
        .join('')
      return `
        <div class="tooltip">
          <div class="tooltip-box">
            <div class="tooltip-box">
              <div class="tooltip-header">${data[0].axisValueLabel}:</div>
              <div class="tooltip-body">
                <table>
                  ${tooltipBody}
                </table>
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
        top: '15px',
        left: '100px',
        bottom: '100px',
        containLabel: false
      },
      legend: {
        show: true,
        bottom: '5px'
      },
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'shadow'
        },
        backgroundColor: 'rgba(255,255,255,0.8)',
        borderColor: 'rgba(255,255,255,0.8)',
        formatter: tooltipHtml
      },
      yAxis: {
        data: [],
        name: $t('$price2'),
        position: 'left',
        nameLocation: 'middle',
        nameGap: 5,
        nameRotate: 90,
        minInterval: 1,
        splitLine: {
          show: true
        },
        axisLabel: {
          color: '#000',
          fontStyle: 'normal',
          fontWeight: 'normal',
          fontFamily: 'Helvetica',
          fontSize: 11,
          width: 100,
          overflow: 'truncate',
          formatter: function (value) {
            return formatSalesUnit(value)
          }
        }
      },
      xAxis: {
        axisLabel: {
          fontSize: 12,
          color: '#000',
          fontStyle: 'normal',
          fontWeight: 'normal',
          fontFamily: 'Helvetica',
          interval: 1
        }
      },
      series: []
    }
    const symbols = ['circle', 'square', 'diamond', 'triangle', 'triangle-down']
    const updateOption = () => {
      const updatedOption = getOption()
      if (!state.prices?.list?.length) return

      const series = state.prices.list?.map((item, index) => ({
        name: item.asin,
        data: item.price.map((price) => price.value),
        symbol: symbols[index % 5],
        symbolSize: 8
      }))

      updatedOption.series = series

      updatedOption.xAxis.data = state.prices.dates || []
      const oriOption = getOption()
      if (series.length <= 8) {
        oriOption.grid.bottom = '90px'
      } else if (series.length <= 16) {
        oriOption.grid.bottom = '120px'
      } else {
        oriOption.grid.bottom = '150px'
      }

      mergeOption(updatedOption)
      setOption(oriOption)

      const dom = document.getElementById('price-trend-line-chart')
      nextTick(() => {
        drawChart(dom)
      })
    }

    onMounted(() => {
      mergeOption(option)
      updateOption()
    })
    watch(
      () => props.resultState.prices,
      (newVal) => {
        if (!route.query.asin && props.resultState.prices?.list) {
          mergeOption(option)
          updateOption()
        }
      },
      {
        deep: true
      }
    )
    const download = (type) => emit('download', type)

    const getAllAuthPro = (auth) => store.getters['example/getAllAuthPro'](auth)

    return {
      download,
      getAllAuthPro,
      resize,
      priceId
    }
  }
})
</script>

<style scoped lang="scss">
:deep(.tooltip) {
  color: black;
  font-size: 10px;
  font-weight: bold;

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
