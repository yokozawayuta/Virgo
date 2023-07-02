<template>
  <div class="chart-title">{{ $t('$shop_rank') }}</div>
  <div id="ranking-trend-line-chart" :style="{ minHeight: '400px' }"></div>
</template>

<script>
import { defineComponent, onMounted, reactive, watch } from 'vue'

import { useChart } from 'src/util/chart.js'
// import { $t } from 'src/boot/i18n'

export default defineComponent({
  props: {
    resultState: {
      require: true
    }
  },
  setup(props, { emit }) {
    const chartId = 'asin-ranking-trend-chart'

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
      id: 'ranking-trend-line-chart'
    })
    // const tooltipHtml = (params) => {
    //   const toolHtml = `
    //   <div style="font-size:10px; font-weight: 700; color:#000">
    //     <div>
    //       <p>${params.data.date}</p>
    //     </div>
    //     ---------
    //     <div>
    //       <p>${$t('$trend_table4')}:${params.data.value}</p>
    //     </div>
    //   </div>
    //   `
    //   return toolHtml
    // }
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
      legend: {
        show: true,
        y: 'bottom'
      },
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'shadow'
        }
      },
      yAxis: {
        data: [],
        inverse: true,
        position: 'left',
        splitLine: {
          show: true
        },
        min: 1,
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
    const updateOption = () => {
      const updatedOption = getOption()

      const rankingState = state.categoryRanks.map((value) => {
        const rankingData = value.trend.map((rankValue) => {
          return rankValue.rank === 0 ? '圏外' : rankValue.rank
        })
        return {
          name: value.cid_path_title,
          data: rankingData
        }
      })
      updatedOption.series = rankingState

      const dateArr = state.sales.map((value) => {
        return value.date
      })
      updatedOption.xAxis.data = dateArr
      const oriOption = getOption()

      mergeOption(updatedOption)
      setOption(oriOption)

      const dom = document.getElementById('ranking-trend-line-chart')

      drawChart(dom)
    }

    onMounted(() => {
      mergeOption(option)
      updateOption()
    })

    watch(state, (_) => {
      updateOption()
    })
    return {
      chartId,
      option,
      updateOption,
      getMyChart,
      init,
      resize
    }
  }
})
</script>
