<template>
  <div class="chart-title">売上指数（日）</div>
  <div :id="salesChartId" :style="{ minHeight: '400px' }"></div>
</template>

<script>
import { defineComponent, onMounted, reactive, watch } from 'vue'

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
    console.log(state)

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
                        <span style="font-size:16px;">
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
            <div style="color:black; font-weight:700; font-size: 16px;">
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
        top: '40px',
        left: '30px',
        bottom: '30px'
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
        borderColor: '#fff',
        backgroundColor: '#fff',
        formatter: function (params) {
          return tooltipHtml(params)
        }
      },
      yAxis: {
        data: [],
        position: 'left',
        inverse: false,
        type: 'value',
        nameLocation: 'middle',
        nameGap: 40,
        splitLine: {
          show: true
        },
        axisLabel: {
          color: '#000',
          fontStyle: 'normal',
          fontWeight: 'normal',
          fontFamily: 'Helvetica',
          fontSize: 11,
          width: 50,
          overflow: 'truncate',
          // formatter: function (value) {
          //   if (value >= 1000) {
          //     // 1000以上の場合は"k"単位で表示
          //     return (value / 1000).toFixed(0) + 'k'
          //   } else {
          //     return value
          //   }
          // }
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
          rotate: 45
          // align: ''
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
          data: salesData,
          itemStyle: {
            color: '#7aace6',
            normal: {
              color: '#7aace6'
            }
          }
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
      drawChart(dom)
    }
    onMounted(() => {
      // setOption(option)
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
        return (
          numFormat(item / 100000000, decimals) + $t('$oneHundredMillionYen')
        )
      } else if (item > 9500000) {
        return numFormat(item / 10000000, decimals) + $t('$tenMillionYen')
      } else if (item > 950000) {
        return numFormat(item / 1000000, decimals) + $t('$millionYen')
      } else if (item > 95000) {
        return numFormat(item / 100000, decimals) + $t('$oneHundredThousandYen')
      } else if (item >= 9500) {
        return numFormat(item / 10000, decimals) + $t('$tenThousandYen')
      } else if (item >= 950) {
        return numFormat(item / 1000, decimals) + $t('$thousandYen')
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
