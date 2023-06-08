<template>
  <div class="chart-title">売上指数（千円）</div>
  <div
    :id=childChartId
    :style="{ height: height + 'px', minHeight: '400px' }">
  </div>
</template>

<script>
import { computed, defineComponent, watch } from 'vue'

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
          value: value.sales / 1000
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
    // APIで返ってきたデータからdateの値だけを抽出したもの
    const dateData = computed(() => {
      const dates = resultData.value.map(value => {
        return value.date
      })
      return dates
    })

    const {
      // mergeOption,
      getOption,
      // setOption,
      init,
      resize
    } = useChart({
      type: 'bar',
      id: childChartId.value
    })

    const option = getOption()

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

    const setChart = () => {
      option.series = seriesData.value
      option.yAxis.data = dateData.value
      const oriOption = getOption()
      const xAxis = oriOption.xAxis
      const yAxis = oriOption.yAxis

      option.xAxis = yAxis
      option.yAxis = xAxis

      oriOption.xAxis.axisLabel.color = function (value) {
        return isWeekend(value) ? '#ff7113' : '#666666'
      }
      init()
    }

    watch(seriesData, (_) => {
      setChart()
    })

    return {
      childChartId,
      seriesData,
      resultData,
      dateData,
      setChart,
      init,
      resize
    }
  }
})

</script>

<style></style>
