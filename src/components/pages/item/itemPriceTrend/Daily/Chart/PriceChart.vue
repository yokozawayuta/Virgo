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
      <div id="price-trend-line-chart" :style="{ minHeight: '400px' }"></div>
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
import { defineComponent, onMounted, reactive, watch, nextTick } from 'vue'

import { $t } from 'src/boot/i18n'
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
        nameGap: 0,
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
            return formatSalesUnitModify(value)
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

    watch(state, (_) => {
      updateOption()
    })

    onMounted(() => {
      mergeOption(option)
      updateOption()
    })

    const download = (type) => emit('download', type)

    const getAllAuthPro = (auth) => store.getters['example/getAllAuthPro'](auth)

    function formatSalesUnitModify(item, decimals = 0, isAxisUnit = false) {
      if (item >= 95000000) {
        const needDecimal =
          Math.floor((item / 100000000) * 10) % 10 !== 0 ? 1 : 0
        return (
          numFormat(item / 100000000, needDecimal) + $t('$oneHundredMillionYen')
        )
      } else if (item > 9500000) {
        const needDecimal =
          Math.floor((item / 10000000) * 10) % 10 !== 0 ? 1 : 0
        return numFormat(item / 10000000, needDecimal) + $t('$tenMillionYen')
      } else if (item > 950000) {
        const needDecimal = Math.floor((item / 1000000) * 10) % 10 !== 0 ? 1 : 0
        return numFormat(item / 1000000, needDecimal) + $t('$millionYen')
      } else if (item > 95000) {
        const needDecimal = Math.floor((item / 100000) * 10) % 10 !== 0 ? 1 : 0
        return (
          numFormat(item / 100000, needDecimal) + $t('$oneHundredThousandYen')
        )
      } else if (item >= 9500) {
        const needDecimal = Math.floor((item / 10000) * 10) % 10 !== 0 ? 1 : 0
        return numFormat(item / 10000, needDecimal) + $t('$tenThousandYen')
      } else if (item >= 950) {
        const needDecimal = Math.floor((item / 1000) * 10) % 10 !== 0 ? 1 : 0
        return numFormat(item / 1000, needDecimal) + $t('$thousandYen')
      } else if (isAxisUnit) {
        return numFormat(item, decimals) + $t('$yen')
      } else {
        return numFormat(item) + $t('$yen')
      }
    }

    return {
      download,
      getAllAuthPro,
      resize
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
