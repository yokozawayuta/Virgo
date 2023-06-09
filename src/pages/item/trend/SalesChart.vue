<template>
  <div class="chart-title">{{ $t('$trend_table4') }}</div>
  <div
    :id=childChartId
    :style="{ minHeight: '400px' }">
  </div>
</template>

<script>
import { computed, defineComponent, onMounted, watch } from 'vue'
import { $t } from 'src/boot/i18n'
import { useChart } from 'src/util/chart.js'

export default defineComponent({
  props: {
    chartId: {
      type: String,
      requierd: true
    },
    resultState: {
      requierd: true
    }
  },
  setup(props, { emit }) {
    const childChartId = computed(() => `${props.chartId}-sales-chart`)
    // const resultData = computed(() => props.resultState)
    const resultData = computed(() => props.resultState)
    // APIで返ってきたデータからsalesの値だけを抽出したもの
    const seriesData = computed(() => {
      const sales = resultData.value.map(value => {
        return {
          date: value.date,
          value: Math.round(value.sales / 1000)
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

    const {
      mergeOption,
      getOption,
      setOption,
      init,
      drawChart
    } = useChart({
      type: 'bar',
      id: childChartId.value
    })

    // APIで返ってきたデータからdateの値だけを抽出したもの
    const dateData = computed(() => {
      const dates = resultData.value.map(value => {
        return value.date
      })
      return dates
    })

    const isWeekend = (day) => {
      if (props.type === 'month') {
        return false
      }
      const date = new Date(day)
      if (date.getDay() % 6 === 0 || date.getDay() % 7 === 7) {
        return true
      } else {
        return false
      }
    }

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
        top: 40
      },
      tooltip: {
        confine: true,
        formatter: function (params) {
          return tooltipHtml(params)
        }
      },
      yAxis: {
        data: []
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

    // 一回だけinit()する
    onMounted(() => {
      const oriOption = getOption()
      const xAxis = oriOption.xAxis
      const yAxis = oriOption.yAxis
      oriOption.xAxis = yAxis
      oriOption.yAxis = xAxis
      oriOption.yAxis.splitNumber = 5
      oriOption.xAxis.axisLabel.color = function (value) {
        return isWeekend(value) ? '#ff7113' : '#666666'
      }
      mergeOption(option)
      init()
    })

    watch(seriesData, (_) => {
      setChart()
    })

    return {
      childChartId
    }
  }
})

</script>

<style></style>
