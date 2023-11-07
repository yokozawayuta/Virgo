<template>
  <div class="chart-title">{{ $t('$shop_rank') }}</div>
  <div :id="rankChartId" :style="{ minHeight: '400px' }"></div>
</template>

<script>
import { defineComponent, reactive, ref, watch } from 'vue'

import { $t } from 'src/boot/i18n'
import { useChart } from 'src/util/chart.js'
export default defineComponent({
  props: {
    resultState: {
      require: true
    }
  },
  setup(props, { emit }) {
    const chartId = 'asin-ranking-trend-chart'
    const rankChartId = 'ranking-trend-line-chart'
    const max = ref(0)
    const state = reactive(props.resultState)
    const {
      mergeOption,
      drawChart,
      init,
      resize,
      getOption,
      setOption,
      getMyChart
    } = useChart({
      type: 'line',
      id: rankChartId
    })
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
      legend: {
        show: true,
        y: 'bottom'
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
          let html = `<div style="color:black; font-weight:700; font-size: 12px;"><div>${date}:</div><table>`
          params.forEach((item) => {
            html += `<tr><td style="color:${item.color}; font-size: 12px;">${
              item.seriesName
            }</td>
            <td style="width:30px">&nbsp;</td>
            <td align="right" style="font-size: 14px;">${
              item.data !== max.value + 50 ? `${item.data}位` : '圏外'
            }</td></tr>`
          })
          html += '</table></div>'
          return html
        }
      },
      yAxis: {
        data: [],
        minInterval: 1,
        inverse: true,
        position: 'left',
        splitLine: {
          show: true
        },
        min: 1,
        name: $t('$shop_rank'),
        nameLocation: 'middle',
        nameGap: 0,
        axisLabel: {
          color: '#000',
          fontStyle: 'normal',
          fontWeight: 'normal',
          fontFamily: 'Helvetica',
          fontSize: 11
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
    const symbols = ['circle', 'square', 'diamond', 'triangle', 'triangle-down']
    const updateOption = () => {
      const updatedOption = getOption()
      max.value = 0
      state.categoryRanks.forEach((value, index) => {
        value.trend.forEach((rankValue) => {
          if (max.value < rankValue.rank) {
            max.value = rankValue.rank
          }
        })
      })
      const rankingState = state.categoryRanks.map((value, index) => {
        const rankingData = value.trend.map((rankValue) => {
          return rankValue.rank === 0 ? max.value + 50 : rankValue.rank
        })
        return {
          name: value.cid_path_title,
          data: rankingData,
          symbol: symbols[index % 5],
          symbolSize: 6
        }
      })
      updatedOption.series = rankingState
      console.log(updatedOption.series)
      const dateArr = state.sales.map((value) => {
        return value.date
      })
      updatedOption.xAxis.data = dateArr
      const oriOption = getOption()
      if (updatedOption.series.length > 0) {
        updatedOption.series[0].markLine = {
          silent: true,
          symbol: ['none', 'none'], // none为标线两端的样式为无，可更改
          lineStyle: {
            normal: {
              color: 'red', // 这儿设置安全基线颜色
              type: 'dashed', // 虚线
              width: 2
            }
          },
          data: [
            {
              silent: false,
              yAxis: max.value + 20,
              name: ''
            }
          ],
          label: {
            normal: {
              padding: [6, 3, 16, -20]
            },
            name: ''
          }
        }
      }

      updatedOption.yAxis = {
        ...updatedOption.yAxis,
        axisLabel: {
          formatter: function (value) {
            const texts = []
            if (value > max.value + 20) {
              texts.push('')
            } else {
              texts.push(value)
            }
            return texts
          }
        }
      }
      mergeOption(updatedOption)
      setOption(oriOption)

      const dom = document.getElementById('ranking-trend-line-chart')
      drawChart(dom)
    }

    watch(
      () => props.resultState.categoryRanks,
      (newVal) => {
        mergeOption(option)
        updateOption()
      },
      {
        deep: true
      }
    )
    return {
      chartId,
      rankChartId,
      option,
      updateOption,
      getMyChart,
      init,
      resize
    }
  }
})
</script>
