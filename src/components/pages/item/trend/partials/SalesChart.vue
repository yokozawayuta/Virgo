<template>
  <div class="chart-title">{{ $t('$trend_tablep2') }}</div>
  <div :id="childChartId" :style="{ minHeight: '400px' }"></div>
</template>

<script>
import { computed, defineComponent, onMounted, watch } from 'vue'

import { $t } from 'src/boot/i18n'
import { useChart } from 'src/util/chart.js'
import { numFormat } from 'src/util/numFormat.js'
export default defineComponent({
  props: {
    chartId: {
      type: String,
      required: true
    },
    resultState: {
      required: true
    }
  },
  setup(props, { emit }) {
    const childChartId = computed(() => `${props.chartId}-sales-chart`)

    const resultData = computed(() => props.resultState)

    const seriesData = computed(() => {
      const sales = resultData.value.map((value) => {
        return {
          date: value.date,
          value: Math.round(value.sales / 1000),
          emphasis: {
            itemStyle: {
              borderColor: 'rgba(100, 100, 100, 0.3)',
              borderWidth: 0
            }
          }
        }
      })
      const series = [
        {
          name: '',
          data: sales
        }
      ]
      return series
    })

    const { mergeOption, getOption, setOption, init, drawChart, resize } =
      useChart({
        type: 'bar',
        id: childChartId.value
      })

    const dateData = computed(() => {
      const dates = resultData.value.map((value) => {
        return value.date
      })
      return dates
    })

    const tooltipHtml = (data) => {
      const toolHtml = `
      <tr>
        <td>
          ${$t('$asinSalesUnit')}:
        </td>
        <td style="width:5px;">
          &nbsp;
        </td>
        <td align="right">
          <span style="font-size:14px;">
            ${numFormat(data)}千円
          </span>
        </td>
        <td align="right">
          <span style="font-weight:normal; font-size:8px; color:#666">
            (${data > 0 ? $t('$about') : ''}${formatSalesUnitModify(
        data * 1000
      )})
          </span>
        </td>
      </tr>
      `
      return toolHtml
    }

    const option = {
      title: {
        text: '',
        left: 'center'
      },
      grid: {
        top: '15px',

        right: '0.5%',
        left: '100px',
        bottom: '60px',
        containLabel: false
      },
      tooltip: {
        confine: true,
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
        formatter: function (params) {
          const date = params[0].axisValue
          const data = params[0].data.value
          return `
          <div style="color:black; font-weight:700; font-size: 12px;">
            <div>${date}:</div>
            <table>${tooltipHtml(data)}</table>
          </div>`
        }
      },
      yAxis: {
        minInterval: 1,
        data: [],
        name: $t('$trend_tablep2'),
        nameLocation: 'middle',
        nameGap: 0,
        nameTextStyle: {
          padding: [0, 0, 60, 0]
        }
      },
      series: []
    }

    const setChart = () => {
      const updatedOption = getOption()
      updatedOption.series = seriesData.value
      updatedOption.xAxis.data = dateData.value
      const oriOption = getOption()
      mergeOption(updatedOption)
      setOption(oriOption)

      const dom = document.getElementById(childChartId.value)
      drawChart(dom)
    }

    onMounted(() => {
      const oriOption = getOption()
      const xAxis = oriOption.xAxis
      const yAxis = oriOption.yAxis
      oriOption.xAxis = yAxis
      oriOption.yAxis = xAxis
      oriOption.yAxis.splitNumber = 5
      oriOption.yAxis.axisLabel = {
        formatter: function (value) {
          return formatSalesUnitModify(value * 1000)
        },
        color: '#000',
        fontStyle: 'normal',
        fontWeight: 'normal',
        fontFamily: 'Helvetica',
        fontSize: 11
      }

      const isSaturday = (day) => {
        const count = props.resultState[0].date.split('-').length - 1
        if (count === 1) {
          return false
        }
        return new Date(day).getDay() === 6
      }
      const isSunday = (day) => {
        const count = props.resultState[0].date.split('-').length - 1
        if (count === 1) {
          return false
        }
        return new Date(day).getDay() === 0
      }
      oriOption.xAxis.axisLabel.fontSize = 11
      oriOption.xAxis.axisLabel.color = (day) => {
        if (isSunday(day)) {
          return '#FF7113'
        } else if (isSaturday(day)) {
          return '#2B5FCB'
        } else {
          return '#666666'
        }
      }
      mergeOption(option)
      init()
    })

    watch(seriesData, (_) => {
      setChart()
    })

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
      childChartId,
      resize
    }
  }
})
</script>
