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

    const { mergeOption, drawChart, resize, getOption, setOption, getMyChart } =
      useChart({
        type: 'bar',
        id: salesChartId
      })

    const tooltipHtml = (params) => {
      const toolHtml = `

      <div style="font-size:10px; font-weight: 700; color:#000">
        <div>
          <p>${params[0].data.date}</p>
        </div>
        <div>
          <p>${$t('$trend_table4')}:${numFormat(params[0].data.value)}円</p>
        </div>
      </div>
      `
      return toolHtml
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
          formatter: function (value) {
            if (value >= 1000) {
              // 1000以上の場合は"k"単位で表示
              return (value / 1000).toFixed(0) + 'k'
            } else {
              return value
            }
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
          name: '',
          data: salesData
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
    return {
      salesChartId,
      getMyChart,
      resize
    }
  }
})
</script>
