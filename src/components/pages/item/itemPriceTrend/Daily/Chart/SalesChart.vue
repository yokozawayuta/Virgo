<template>
  <ChartFrame id="daily-sales-chart" @resize="chartResize" @download="download">
    <template #title>
      <font-awesome-icon :icon="['fas', 'chart-bar']" class="b-mr-10" />
      {{ $t('$scale_bar4') }}
    </template>
    <template #content>
      <div class="chart-title">
        {{ $t('$daily') + $t('$trend_tablep2') }}
      </div>
      <div :id="salesChartId" :style="{ minHeight: '370px' }"></div>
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
import {
  defineComponent,
  reactive,
  watch,
  inject,
  onMounted,
  nextTick
} from 'vue'

import { $t } from 'src/boot/i18n'
import store from 'src/store/index.js'
import { useChart } from 'src/util/chart.js'
import { numFormat } from 'src/util/numFormat.js'

import ChartFrame from 'src/components/ChartFrame.vue'
import NButton from 'src/components/NButton.vue'

export default defineComponent({
  components: {
    NButton,
    ChartFrame
  },
  emits: ['download'],
  props: {
    resultState: { require: true },
    chartResize: { require: true }
  },
  injects: ['trendSalesApiGetDone'],
  setup(props, { emit }) {
    const salesChartId = 'sales-trend-line-chart'

    const state = reactive(props.resultState)

    const { mergeOption, drawChart, resize, getOption, setOption, getMyChart } =
      useChart({
        type: 'bar',
        id: salesChartId
      })

    const excludePaleBlue = (color) => {
      if (color === 'rgba(63,144,237,0.2)') {
        return '#333333'
      } else {
        return color
      }
    }
    const option = {
      title: { text: '', left: 'center' },
      grid: {
        top: '20px',
        left: '100px',
        bottom: '100px',
        containLabel: false
      },
      legend: {
        show: true,
        textStyle: {
          fontWeight: 'bold'
        }
      },
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'shadow'
        },
        textStyle: {
          color: 'black',
          width: '200px'
        },
        borderWidth: 1,
        backgroundColor: 'rgba(255,255,255,0.8)',
        borderColor: 'rgba(255,255,255,0.8)',
        formatter: (params) => {
          const date = params[0].axisValue
          const html = params.reduce(
            (html, { color, seriesName, data }) =>
              `${html}
                    <tr>
                      <td style="color:${excludePaleBlue(color)}">
                        ${seriesName}
                      </td>
                      <td style="width:30px;">
                        &nbsp;
                      </td>
                      <td align="right">
                        <span style="font-size:12px;">
                        ${numFormat(data.value)}円</span>
                      </td>
                      <td align="left">
                        <span style="font-weight:normal; font-size:8px; color:#666">
                          (${
                            data.value > 0 ? $t('$about') : ''
                          }${formatSalesUnitModify(data.value)})
                        </span>
                      </td>
                    </tr>`,
            ''
          )
          return `
            <div style="color:black; font-weight:700; font-size: 10px;">
              <div>${date}:</div>
              <table>${html}</table>
            </div>`
        }
      },
      yAxis: {
        data: [],
        position: 'left',
        inverse: false,
        minInterval: 1,
        type: 'value',
        nameLocation: 'middle',
        nameGap: 0,
        splitLine: { show: true },
        axisLabel: {
          color: '#000',
          fontStyle: 'normal',
          fontWeight: 'normal',
          fontFamily: 'Helvetica',
          fontSize: 11,
          width: 50,
          overflow: 'truncate',
          formatter: function (value) {
            return formatSalesUnitModify(value)
          }
        }
      },
      xAxis: {
        type: 'category',
        splitLine: { show: false },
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
    const updateOption = () => {
      const updatedOption = getOption()
      const salesData = state.sales.map((value) => ({
        date: value.date,
        value: value.sales
      }))

      updatedOption.series = [
        {
          name: $t('$sales'),
          data: salesData
        }
      ]

      const dateArr = state.sales.map((value) => value.date)
      updatedOption.xAxis.data = dateArr
      const oriOption = getOption()
      mergeOption(updatedOption)

      updatedOption.legend = {
        show: true,
        bottom: '10',
        textStyle: {
          fontWeight: 'bold'
        }
      }
      oriOption.grid.bottom = '90px'
      oriOption.yAxis = [
        {
          type: 'value',
          name: $t('$daily') + $t('$trend_tablep2'),
          position: 'left',
          nameLocation: 'middle',
          nameGap: 65,
          minInterval: 1,
          nameRotate: 90,
          splitLine: {
            show: true
          },
          axisLabel: {
            formatter: function (value) {
              return formatSalesUnitModify(value)
            },
            color: '#000',
            fontStyle: 'normal',
            fontWeight: 'normal',
            fontFamily: 'Helvetica',
            fontSize: 11
          }
        }
      ]
      setOption(oriOption)
      const dom = document.getElementById('sales-trend-line-chart')
      nextTick(() => {
        drawChart(dom)
      })
    }

    const done = inject('trendSalesApiGetDone')
    watch(done, (_) => {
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
      formatSalesUnitModify,
      download,
      getAllAuthPro,
      getMyChart,
      resize,
      salesChartId
    }
  }
})
</script>
