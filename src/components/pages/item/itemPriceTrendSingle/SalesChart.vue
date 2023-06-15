<template>
  <div class="chart-title">売上指数（日）</div>
  <div
    :id="salesChartId"
    :style="{ minHeight: '400px' }"
    @resize="resize"
  ></div>
</template>

<script>
import { defineComponent, onMounted, reactive, watch } from 'vue'

import { $t } from 'src/boot/i18n'
import { useChart } from 'src/util/chart.js'

export default defineComponent({
  props: {
    resultState: {
      require: true
    }
  },
  setup(props, { emit }) {
    const salesChartId = 'sales-trend-line-chart'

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
      type: 'bar',
      id: salesChartId,
      unitType: 'sales'
    })

    const tooltipHtml = (params) => {
      const toolHtml = `
      <div style="font-size:10px; font-weight: 700; color:#000">
        <div>
          <p>${params.data.date}</p>
        </div>
        <div>
          <p>${$t('$trend_table4')}:${params.data.value}</p>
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
        confine: true,
        formatter: function (params) {
          return tooltipHtml(params)
        }
      },
      yAxis: {
        data: [],
        position: 'left',
        nameLocation: 'middle',
        nameGap: 40,
        nameRotate: 90,
        splitLine: {
          show: true
        },
        axisLabel: {
          color: '#000',
          fontStyle: 'normal',
          fontWeight: 'normal',
          fontFamily: 'Helvetica',
          fontSize: 11
        }
      },
      xAxis: {
        labels: {
          step: 1,
          rotation: -45,
          color: '#000',
          fontStyle: 'normal',
          fontWeight: 'normal',
          fontFamily: 'Helvetica',
          fontSize: 11
        }
      },
      series: []
    }
    const updateOption = () => {
      const updatedOption = getOption()

      const salesData = state.sales
        .map((value) => {
          return {
            date: value.date,
            value: value.sales
          }
        })
        .reverse()
      const series = [
        {
          name: '',
          data: salesData
        }
      ]

      updatedOption.series = series
      const dateArr = state.sales
        .map((value) => {
          return value.date
        })
        .reverse()
      updatedOption.xAxis.data = dateArr
      const oriOption = getOption()

      mergeOption(updatedOption)
      setOption(oriOption)

      const dom = document.getElementById('sales-trend-line-chart')
      drawChart(dom)
    }
    onMounted(() => {
      const oriOption = getOption()
      const xAxis = oriOption.xAxis
      const yAxis = oriOption.yAxis
      oriOption.xAxis = yAxis
      oriOption.yAxis = xAxis
      oriOption.yAxis.splitNumber = 5
      oriOption.xAxis.labels = {
        step: 1,
        rotation: -45
      }
      mergeOption(option)
      init()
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
