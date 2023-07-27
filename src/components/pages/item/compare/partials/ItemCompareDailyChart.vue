<template>
  <div>
    <ChartFrame :chartId="chartId" @resize="mResize" @download="emitDownload">
      <template #title>
        <div class="title">
          <q-icon name="fas fa-chart-line"></q-icon>
          {{ $t('$splineChart') }}
        </div>
      </template>
      <template #btns>
        <div class="q-mr-xs" v-if="!getAllAuthPro('CsvDownloadForbidden')">
          <NButton
            colorType="white"
            class="btn"
            @click.stop="emitDownload('xls')"
          >
            <q-icon class="fas fa-download q-mr-xs"></q-icon>
            XLS DL
          </NButton>
        </div>
        <div class="q-mr-md" v-if="!getAllAuthPro('CsvDownloadForbidden')">
          <NButton
            colorType="white"
            class="btn"
            @click.stop="emitDownload('csv')"
          >
            <q-icon class="fas fa-download q-mr-xs"></q-icon>
            CSV DL
          </NButton>
        </div>
      </template>
      <template #content>
        <template v-if="!showNoData">
          <div class="chart-title">{{ title }}</div>
          <div
            :id="chartId + 'line'"
            :style="{ height: '400px', minHeight: '400px' }"
          ></div>
        </template>
        <div v-else class="showNoData">{{ $t('$noData') }}</div>
      </template>
    </ChartFrame>
  </div>
</template>
<script>
import { defineComponent, reactive, toRefs, nextTick, onMounted } from 'vue'
import { useRoute } from 'vue-router'

import { $t } from 'src/boot/i18n'
import store from 'src/store/index.js'
import { useChart } from 'src/util/chart.js'
import { numFormat } from 'src/util/numFormat.js'

import { ChartFrame, NButton } from 'src/components/'

export default defineComponent({
  name: 'NewLineChart',
  components: {
    ChartFrame,
    NButton
  },
  props: {
    data: {}
  },
  emits: ['download'],
  setup(prop, { emit }) {
    const route = useRoute()
    const state = reactive({
      market: route.query.Cpage || 'rakuten',
      title: $t('$monthly') + $t('$salesIndexUnitOfYen'),
      showNoData: false,
      chartId: 'month',
      option: {
        xAxis: { data: [], axisLabel: { rotate: 45 } },
        series: [],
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
          formatter: (params) => {
            const date = params[0].axisValue
            const html = params.reduce(
              (html, { color, seriesName, data }) =>
                `${html}
                    <tr>
                      <td style="color:${excludePaleBlue(color)}">
                        ${trim(seriesName, 20)}
                      </td>
                      <td style="width:30px;">
                        &nbsp;
                      </td>
                      <td align="right">
                        <span style="font-size:14px;">
                        ${numFormat(data)}円</span>
                      </td>
                      <td align="right">
                        <span style="font-weight:normal; font-size:8px; color:#666">
                          (${
                            data > 0 ? $t('$about') : ''
                          }${formatSalesUnitModify(data)})
                        </span>
                      </td>
                    </tr>`,
              ''
            )
            return `
            <div style="color:black; font-weight:700; font-size: 12px;">
              <div>${date}:</div>
              <table>${html}</table>
            </div>`
          }
        }
      }
    })

    const trim = (str, length) => {
      if (str.length > length) {
        const trimmedString = str.substr(0, length)
        return trimmedString + '...'
      } else {
        return str
      }
    }
    const symbols = ['circle', 'square', 'diamond', 'triangle', 'triangle-down']
    const generateChart = () => {
      console.log(state.result)
      // TODO: ココカラ下
      const list = state.result.list
      const dates = state.result[0].trend

      const xAxisDate = []
      dates.forEach((item) => {
        xAxisDate.push(item.date)
      })
      state.option.xAxis.data = xAxisDate

      const all = []
      list.forEach((item, index) => {
        const data = []
        item.trend.forEach((item2, index2) => {
          data.push(item2.sales)
        })

        all.push({
          name:
            list[index].info.compare_title +
            '...(' +
            item.info.item_title +
            ')',
          data,
          type: 'line',
          z: 999,
          symbol: symbols[index],
          emphasis: {
            itemStyle: {
              borderColor: 'rgba(100, 100, 100, 0.3)',
              borderWidth: 10,
              shadowBlur: 10,
              shadowColor: 'rgba(200, 200, 200, 0.1)',
              shadowOffsetY: 5
            }
          }
        })
      })

      state.option.series = all
      console.log(state.option.series)
      const arrays = []

      prop.data.list[0].trend?.forEach((i) => {
        state.option.xAxis.data.push(i.date)
      })

      prop.data.list.forEach((item) => {
        const data = []
        item.trend?.forEach((i) => {
          data.push(i.sales)
        })
        arrays.push(data)
        state.option.series.push({
          name: trim(item.info.item_title, 50),
          type: 'line',
          data,
          symbol: 'circle',
          symbolSize: 10,
          z: 999,
          emphasis: {
            itemStyle: {
              borderColor: 'rgba(100, 100, 100, 0.3)',
              borderWidth: 10,
              shadowBlur: 10,
              shadowColor: 'rgba(200, 200, 200, 0.1)',
              shadowOffsetY: 5
            }
          }
        })
      })
      const sum = arrays[0].map((_, i) =>
        arrays.reduce((total, element) => total + element[i], 0)
      )
      state.option.series.push({
        name: $t('$sum'),
        type: 'bar',
        data: sum,
        symbol: 'circle',
        symbolSize: 10,
        z: 999,
        itemStyle: {
          color: 'rgba(63,144,237,0.2)'
        },
        emphasis: {
          itemStyle: {
            borderColor: 'rgba(100, 100, 100, 0.3)',
            borderWidth: 0
          }
        }
      })

      setOption(lineBaseOption)
      mergeOption(state.option)
      const mergedOption = getOption()

      mergedOption.legend = {
        show: true,
        bottom: '10',
        textStyle: {
          fontWeight: 'bold'
        }
      }

      mergedOption.grid.bottom = '50px'
      mergedOption.yAxis = [
        {
          type: 'value',
          name: $t('$monthly') + $t('$salesIndexUnitOfYen'),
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
      setOption(mergedOption)

      init()
    }

    onMounted(() => {
      if (!prop.data) {
        state.showNoData = true
      } else {
        state.showNoData = false
        nextTick(() => {
          generateChart()
        })
      }
    })

    const mResize = () => {
      if (getMyChart()) {
        resize()
      }
    }

    const emitDownload = (type) => {
      emit('download', type)
    }

    const getAllAuthPro = (auth) => {
      return store.getters['example/getAllAuthPro'](auth)
    }

    const { mergeOption, init, resize, getOption, setOption, getMyChart } =
      useChart({
        type: 'line',
        id: 'monthline',
        unitType: 'sales'
      })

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
        type: 'value',
        splitLine: {
          show: true
        },
        zlevel: 0,
        axisLabel: {
          color: '#000',
          fontStyle: 'normal',
          fontWeight: 'normal',
          fontFamily: 'Helvetica',
          fontSize: 10
        }
      },
      series: [],
      legend: {
        show: false,
        textStyle: {
          fontWeight: 'bold'
        }
      },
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
      excludePaleBlue,
      formatSalesUnitModify,
      lineBaseOption,
      mResize,
      emitDownload,
      getAllAuthPro,
      ...toRefs(state)
    }
  }
})
</script>
<style scoped lang="scss">
.showNoData {
  line-height: 60px;
  text-align: center;
}
</style>
