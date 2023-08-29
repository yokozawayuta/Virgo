<template>
  <div class="chart-title">{{ $t('$daily') + $t('$trend_tablep2') }}</div>
  <div :id="salesChartId" :style="{ minHeight: '400px' }"></div>
</template>

<script>
import { defineComponent, onMounted, reactive, watch, nextTick } from 'vue'

import { $t } from 'src/boot/i18n'
import { useChart } from 'src/util/chart.js'
import { numFormat } from 'src/util/numFormat.js'

export default defineComponent({
  props: {
    resultState: {
      require: true
    }
  },
  setup(props, { emit }) {
    const salesChartId = 'sales-trend-line-chart'

    const state = reactive(props.resultState)

    const { mergeOption, drawChart, resize, getOption, setOption, getMyChart } =
      useChart({
        type: 'bar',
        id: salesChartId
      })

    const tooltipHtml = (params) => {
      const date = params[0].axisValue
      const html = params.reduce(
        (html, { color, seriesName, data }) =>
          `${html}
                    <tr>
                      <td style="color:${excludePaleBlue(color)}">
                        ${trim(seriesName, 10)}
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
    const option = {
      title: {
        text: '',
        left: 'center'
      },

      grid: {
        top: '30px',
        left: '100px',
        bottom: '100px',
        containLabel: false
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
        formatter: function (params) {
          return tooltipHtml(params)
        }
      },
      yAxis: {
        data: [],
        position: 'left',
        inverse: false,
        minInterval: 1,
        type: 'value',
        nameLocation: 'middle',
        name: $t('$daily') + $t('$trend_tablep2'),
        nameGap: 0,
        splitLine: {
          show: true
        },
        nameTextStyle: {
          color: 'rgb(110, 112, 121)'
        },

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
        splitLine: {
          show: false
        },
        axisLabel: {
          fontSize: 11,
          color: '#000',
          fontStyle: 'normal',
          fontWeight: 'normal',
          fontFamily: 'Helvetica',
          rotate: 45,
          interval: 1
        }
      },
      series: []
    }
    const updateOption = () => {
      const updatedOption = getOption()

      const salesData = state.sales.map((value) => {
        return {
          date: value.date,
          value: value.sales
        }
      })
      const series = [
        {
          name: trim(state.item_title, 40),
          data: salesData
        }
      ]

      updatedOption.series = series
      const dateArr = state.sales.map((value) => {
        return value.date
      })
      updatedOption.xAxis.data = dateArr
      const oriOption = getOption()
      updatedOption.legend = {
        show: true,
        bottom: '10',
        textStyle: {
          fontWeight: 'bold'
        }
      }
      mergeOption(updatedOption)
      setOption(oriOption)

      const dom = document.getElementById('sales-trend-line-chart')
      nextTick(() => {
        drawChart(dom)
      })
    }
    onMounted(() => {
      mergeOption(option)
      updateOption()
    })

    watch(state, (_) => {
      updateOption()
    })
    const trim = (str, length) => {
      if (str.length > length) {
        const trimmedString = str.substr(0, length)
        return trimmedString + '...'
      } else {
        return str
      }
    }
    const excludePaleBlue = (color) => {
      if (color === 'rgba(63,144,237,0.2)') {
        return '#333333'
      } else {
        return color
      }
    }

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
      salesChartId,
      getMyChart,
      resize
    }
  }
})
</script>
