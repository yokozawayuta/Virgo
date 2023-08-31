<template>
  <div class="chart-title">{{ $t('$shop_detail_24') }}</div>
  <div :id="childChartId" :style="{ minHeight: '400px' }"></div>
</template>

<script>
import { computed, defineComponent, onMounted, watch } from 'vue'

import { $t } from 'src/boot/i18n'
import { useChart } from 'src/util/chart.js'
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
    const childChartId = computed(() => `${props.chartId}-ranking-chart`)

    const resultData = computed(() => props.resultState)

    const seriesData = computed(() => {
      const itemNum = resultData.value.map((value) => {
        return {
          date: value.date,
          value: value.hot_item_num
        }
      })
      const series = [
        {
          name: '',
          data: itemNum
        }
      ]
      return series
    })

    const dateData = computed(() => {
      const dates = resultData.value.map((value) => {
        return value.date
      })
      return dates
    })

    const { mergeOption, getOption, setOption, init, drawChart, resize } =
      useChart({
        type: 'bar',
        id: childChartId.value
      })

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

    const tooltipHtml = (data) => {
      const toolHtml = `
      <tr>
        <td>
          ${$t('$shop_detail_24')}:
        </td>
        <td style="width:5px;">
          &nbsp;
        </td>
        <td align="right">
          <span style="font-size:14px;">
            ${data}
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
        name: $t('$shop_detail_24'),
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
      oriOption.xAxis.axisLabel.fontSize = 11
      oriOption.yAxis.axisLabel = {
        color: '#000',
        fontStyle: 'normal',
        fontWeight: 'normal',
        fontFamily: 'Helvetica',
        fontSize: 11
      }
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

    return {
      childChartId,
      resize
    }
  }
})
</script>
