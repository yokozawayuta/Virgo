<template>
  <div class="chart-title">{{ $t('$price2') }}</div>
  <div id="price-trend-line-chart" :style="{ minHeight: '400px' }"></div>
</template>

<script>
import { defineComponent, reactive, watch } from 'vue'
import { useRoute } from 'vue-router'

import * as echarts from 'echarts'

import { $t } from 'src/boot/i18n'
import { numFormat } from 'src/util'
import { useChart } from 'src/util/chart.js'
export default defineComponent({
  props: {
    resultState: {
      require: true
    }
  },
  setup(props, { emit }) {
    const state = reactive(props.resultState)

    const { mergeOption, drawChart, getOption, setOption, resize, getMyChart } =
      useChart({
        type: 'line',
        id: 'price-trend-line-chart'
      })
    const symbols = ['circle', 'square', 'diamond', 'triangle', 'triangle-down']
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
            html += `<tr><td style="color:${item.color}">${item.seriesName}</td>
            <td style="width:30px">&nbsp;</td>
            <td align="right" style="font-size: 14px;">
             ${numFormat(item.data)}
            </td></tr>`
          })
          html += '</table></div>'
          return html
        }
      },
      yAxis: {
        data: [],
        minInterval: 1,
        position: 'left',
        nameLocation: 'middle',
        name: $t('$price2'),
        nameGap: 0,
        splitLine: {
          show: true
        },
        axisLabel: {
          color: '#000',
          fontStyle: 'normal',
          fontWeight: 'normal',
          fontFamily: 'Helvetica',
          fontSize: 11,
          width: 100,
          overflow: 'truncate'
        }
      },
      xAxis: {
        axisLabel: {
          fontSize: 11,
          color: '#000',
          fontStyle: 'normal',
          fontWeight: 'normal',
          fontFamily: 'Helvetica',
          rotate: 30,
          interval: 1
        }
      },
      series: []
    }

    const updateOption = () => {
      const updatedOption = getOption()
      const priceState = state.prices.map((value) => {
        return value.value
      })
      const minPriceState = state.minPrices.map((value) => {
        return value.value
      })
      const series = [
        {
          name: '価格',
          data: priceState,
          symbol: symbols[0],
          symbolSize: 6
        },
        {
          name: '最低価格',
          data: minPriceState,
          symbol: symbols[1],
          symbolSize: 6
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

      const dom = document.getElementById('price-trend-line-chart')
      drawChart(dom)
    }
    const route = useRoute()
    watch(
      () => props.resultState.prices,
      (newVal) => {
        if (route.query.asin && Array.isArray(state.prices)) {
          if (document.getElementById('price-trend-line-chart')) {
            echarts
              .init(document.getElementById('price-trend-line-chart'), null, {
                renderer: 'svg'
              })
              .clear()
          }

          mergeOption(option)
          updateOption()
        }
      },
      {
        deep: true
      }
    )

    return {
      resize,
      getMyChart
    }
  }
})
</script>
