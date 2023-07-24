<template>
  <ChartFrame id="daily-sales-chart" @resize="chartResize" @download="download">
    <template #title>
      <q-icon name="fas fa-list"></q-icon>
      {{ $t('$scale_bar4') }}
    </template>
    <template #content>
      <div class="chart-title">売上指数（日）</div>
      <div :id="salesChartId" :style="{ minHeight: '370px' }"></div>
    </template>
    <template #btns>
      <div class="q-mr-xs" v-if="getAllAuthPro('CsvDownload')">
        <NButton colorType="white" class="btn" @click.stop="download('xls')">
          <q-icon class="fas fa-download q-mr-xs"></q-icon>
          XLS DL
        </NButton>
      </div>
      <div class="q-mr-md" v-if="getAllAuthPro('CsvDownload')">
        <NButton colorType="white" class="btn" @click.stop="download('csv')">
          <q-icon class="fas fa-download q-mr-xs"></q-icon>
          CSV DL
        </NButton>
      </div>
    </template>
  </ChartFrame>
</template>

<script>
import { defineComponent, onMounted, reactive, watch } from 'vue'

import { $t } from 'src/boot/i18n'
import store from 'src/store/index.js'
import { useChart } from 'src/util/chart.js'
import { numFormat } from 'src/util/numFormat.js'

import ChartFrame from 'src/components/ChartFrame.vue'
import NButton from 'src/components/NButton.vue'

export default defineComponent({
  components: {
    NButton,
    ChartFrame
  },
  emits: ['download'],
  props: {
    resultState: { require: true },
    chartResize: { require: true }
  },
  setup(props, { emit }) {
    const salesChartId = 'sales-trend-line-chart'

    const state = reactive(props.resultState)

    const { mergeOption, drawChart, resize, getOption, setOption, getMyChart } =
      useChart({
        type: 'bar',
        id: salesChartId
      })

    // const tooltipHtml = (params) => {
    //   const { date, value } = params[0].data
    //   const toolHtml = `
    //     <div style="font-size:10px; font-weight: 700; color:#000">
    //       <div>
    //         <p>${date}</p>
    //       </div>
    //       <div>
    //         <p>${$t('$sales')}:${numFormat(value)}${$t('$yen')}</p>
    //       </div>
    //     </div>
    //   `
    //   return toolHtml
    // }
    const option = {
      title: { text: '', left: 'center' },
      xAxis: {
        type: 'category',
        splitLine: { show: false },
        axisLabel: {
          fontSize: 11,
          color: '#000',
          fontStyle: 'normal',
          fontWeight: 'normal',
          fontFamily: 'Helvetica',
          rotate: 45
        }
      },
      yAxis: {
        data: [],
        position: 'left',
        inverse: false,
        type: 'value',
        nameLocation: 'middle',
        nameGap: 40,
        splitLine: { show: true },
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
      series: []
      // legend: {
      //   show: true,
      //   textStyle: {
      //     fontWeight: 'bold'
      //   }
      // },
      // grid: {
      //   top: '20px',
      //   left: '30px',
      //   bottom: '30px'
      // },
      // tooltip: {
      //   trigger: 'axis',
      //   axisPointer: { type: 'shadow' },
      //   formatter: tooltipHtml
      // }
    }
    const updateOption = () => {
      //
      // setOption(lineBaseOption)
      const updatedOption = getOption()

      const salesData = state.sales.map((value) => ({
        date: value.date,
        value: value.sales
      }))

      updatedOption.series = [{ name: '', data: salesData }]
      const dateArr = state.sales.map((value) => value.date)
      updatedOption.xAxis.data = dateArr
      const oriOption = getOption()

      mergeOption(updatedOption)
      //
      // updatedOption.legend = {
      //   show: true,
      //   bottom: '10',
      //   textStyle: {
      //     fontWeight: 'bold'
      //   }
      // }
      // oriOption.grid.bottom = '50px'
      oriOption.yAxis = [
        {
          type: 'value',
          name: $t('$daily') + $t('$salesIndexUnitOfYen'),
          position: 'left',
          nameLocation: 'middle',
          nameGap: 60,
          nameRotate: 90,
          splitLine: {
            show: true
          },
          axisLabel: {
            formatter: function (value) {
              return formatSalesUnitModify(value)
            },
            color: '#000',
            fontStyle: 'normal',
            fontWeight: 'normal',
            fontFamily: 'Helvetica',
            fontSize: 11
          }
        }
      ]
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

    const download = (type) => emit('download', type)

    const getAllAuthPro = (auth) => store.getters['example/getAllAuthPro'](auth)

    // for Reset
    const img = new Image()
    img.src = require('src/assets/img/graph_backtile_logo-plane-glay.png')
    const lineBaseOption = {
      xAxis: {
        type: 'category',
        axisLabel: {
          color: '#000',
          fontStyle: 'normal',
          fontWeight: 'normal',
          fontFamily: 'Helvetica',
          fontSize: 12,
          interval: 0,
          formatter: function (value) {
            if (value.length > 11) {
              return value.slice(0, 11) + '...'
            } else {
              return value
            }
          }
        }
      },
      yAxis: {
        // type: 'value',
        // splitLine: {
        //   show: true
        // },
        // zlevel: 0
        // axisLabel: {
        //   color: '#000',
        //   fontStyle: 'normal',
        //   fontWeight: 'normal',
        //   fontFamily: 'Helvetica',
        //   fontSize: 10
        // }
      },
      series: [],
      // legend: {
      //   show: false,
      //   textStyle: {
      //     fontWeight: 'bold'
      //   }
      // },
      grid: {
        left: '2.5%',
        right: '2%',
        top: '5%',
        bottom: '1%',
        containLabel: true
      },
      graphic: [
        {
          type: 'image',
          id: 'logo',
          right: 'center',
          bottom: '40%',
          z: 3,
          bounding: 'all',
          style: {
            image: img,
            width: 140,
            height: 40
          }
        }
      ],
      tooltip: {
        backgroundColor: '#fff',
        borderColor: 'rgba(235,235,235,0.8)'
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
      lineBaseOption,
      formatSalesUnitModify,
      download,
      getAllAuthPro,
      getMyChart,
      resize,
      salesChartId
    }
  }
})
</script>
