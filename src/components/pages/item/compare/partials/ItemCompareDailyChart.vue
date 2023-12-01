<template>
  <div>
    <ResultFrame>
      <ChartFrame :chartId="chartId" @resize="mResize" @download="emitDownload">
        <template #title>
          <div class="title">
            <font-awesome-icon :icon="['fas', 'chart-line']" class="b-mr-10" />
            {{ $t('$splineChart') }}
          </div>
        </template>
        <template #btns>
          <div class="q-mr-xs" v-if="!getAllAuthPro('CsvDownloadForbidden')">
            <NButton
              colorType="white"
              class="btn"
              @click.stop="download('xls')"
            >
              <q-icon class="fas fa-download q-mr-xs"></q-icon>
              XLS DL
            </NButton>
          </div>
          <div class="q-mr-md" v-if="!getAllAuthPro('CsvDownloadForbidden')">
            <NButton
              colorType="white"
              class="btn"
              @click.stop="download('csv')"
            >
              <q-icon class="fas fa-download q-mr-xs"></q-icon>
              CSV DL
            </NButton>
          </div>
        </template>
        <template #content>
          <template v-if="!showNoData">
            <div v-loading2="loading">
              <div class="chart-title">{{ title }}</div>

              <div
                :id="amazonId"
                :style="{ height: '400px', minHeight: '400px' }"
              ></div>
            </div>
          </template>
          <div v-else class="showNoData">{{ $t('$noData') }}</div>
        </template>
      </ChartFrame>
    </ResultFrame>
  </div>
</template>
<script>
import {
  defineComponent,
  reactive,
  toRefs,
  nextTick,
  onMounted,
  watch,
  inject
} from 'vue'
import { useRoute } from 'vue-router'

import { $t } from 'src/boot/i18n'
import store from 'src/store/index.js'
import { downloadCsv, downloadExcel } from 'src/util'
import { useChart } from 'src/util/chart.js'
import { formatSalesUnit } from 'src/util/numFormat'
import { numFormat } from 'src/util/numFormat.js'

import { ResultFrame, ChartFrame, NButton } from 'src/components/'

export default defineComponent({
  name: 'AmazonChart',
  components: {
    ResultFrame,
    ChartFrame,
    NButton
  },
  props: {
    data: {},
    loading: {}
  },
  emits: ['download'],
  setup(prop, { emit }) {
    const route = useRoute()
    const state = reactive({
      market: route.query.Cpage || 'rakuten',
      title: $t('$daily') + $t('$trend_tablep2'),
      showNoData: false,
      chartId: 'day',
      amazonId: 'amazon-id',
      result: inject('trendDailySales'),
      option: {
        xAxis: { data: [], axisLabel: {} },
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
          backgroundColor: 'rgba(255,255,255,0.8)',
          borderColor: 'rgba(255,255,255,0.8)',
          formatter: (params) => {
            const date = params[0].axisValue
            const html = params.reduce(
              (html, { color, seriesName, data }) =>
                `${html}
                    <tr>
                      <td style="color:${excludePaleBlue(
                        color
                      )};font-size:14px;">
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
    const colors = [
      '#0D54AC',
      '#ECC81D',
      '#E74C3C',
      '#1ca78b',
      '#a73dba',
      '#808080',
      '#7aace6',
      '#3b3b3f',
      '#9ae57a',
      '#ea9c5a',
      '#747de1',
      '#de5e75',
      '#decc58',
      '#3e8283',
      '#e15d54',
      '#98e1dc'
    ]
    const generateChart = () => {
      const list = state.result
      const dates = state.result[0].trend

      const xAxisDate = []
      dates.forEach((item) => {
        xAxisDate.push(item.date)
      })
      state.option.xAxis.data = xAxisDate

      const all = []
      state.option.series = all

      list.forEach((item, index) => {
        const data = []
        item.trend?.forEach((i) => {
          data.push(i.sales)
        })
        state.option.series.push({
          name: '商品' + (index + 1) + ':   ' + trim(item.info.item_title, 20),
          type: 'line',
          data,
          symbol: symbols[index],
          symbolSize: 9,
          z: 999,
          smooth: true,
          itemStyle: {
            color: colors[index]
          },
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
      if (state.option.series.length > 10) {
        lineBaseOption.grid.bottom = '120'
      }
      setOption(lineBaseOption)
      mergeOption(state.option)
      const mergedOption = getOption()

      mergedOption.legend = {
        show: true,
        align: 'left',
        bottom: '10',
        itemGap: 5,
        textStyle: {
          fontSize: 10,
          fontWeight: 'bold'
        },
        formatter: function (params) {
          return params + '\r\r\r\r\r\r'
        }
      }

      mergedOption.yAxis = [
        {
          type: 'value',
          name: $t('$daily') + $t('$trend_tablep2'),
          position: 'left',
          nameLocation: 'middle',
          nameGap: 65,
          nameRotate: 90,
          minInterval: 1,
          splitLine: {
            show: true
          },
          axisLabel: {
            formatter: function (value) {
              return formatSalesUnit(value)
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

    const downloadData = () => {
      const headerDates = state.result[0].trend.map((element) => {
        return element.date
      })
      const header = ['商品名', 'url', '画像URL', ...headerDates]

      const content = state.result.map((element) => {
        const trend = element.trend.map((trendElement) => {
          return trendElement.sales
        })
        return [
          element.info.item_title,
          element.info.item_url,
          element.info.item_image,
          ...trend
        ]
      })

      return [header, ...content]
    }

    const download = (type) => {
      const outputData = downloadData()
      if (type === 'csv') {
        downloadCsv(outputData)
      } else {
        downloadExcel(outputData)
      }
    }
    onMounted(() => {
      nextTick(() => {})
    })

    watch(
      () => state.result,
      () => {
        if (state.result) {
          generateChart()
        }
      }
    )

    const mResize = () => {
      if (getMyChart()) {
        resize()
      }
    }

    const getAllAuthPro = (auth) => {
      return store.getters['example/getAllAuthPro'](auth)
    }

    const { mergeOption, init, resize, getOption, setOption, getMyChart } =
      useChart({
        type: 'line',
        id: state.amazonId,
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
          interval: 2,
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
        minInterval: 1,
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
        left: '60',
        right: '0.5%',
        top: '3%',
        bottom: '80px',
        containLabel: true
      },
      graphic: [
        {
          type: 'image',
          id: 'logo',
          right: 'center',
          bottom: '55%',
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
      if (color === 'rgba(63,144,237,0.2)' || color === '#98e1dc') {
        return '#333333'
      } else {
        return color
      }
    }

    function formatSalesUnitModify(item, decimals = 0, isAxisUnit = false) {
      if (item >= 95000000) {
        const needDecimal =
          Math.floor((item / 100000000) * 10) % 10 !== 0 ? 1 : 0
        return (
          numFormat(item / 100000000, needDecimal) + $t('$oneHundredMillionYen')
        )
      } else if (item > 9500000) {
        return numFormat(item / 10000000, decimals) + $t('$tenMillionYen')
      } else if (item > 950000) {
        return numFormat(item / 1000000, decimals) + $t('$millionYen')
      } else if (item > 95000) {
        return numFormat(item / 100000, decimals) + $t('$oneHundredThousandYen')
      } else if (item >= 9500) {
        const needDecimal = Math.floor((item / 10000) * 10) % 10 !== 0 ? 1 : 0
        return numFormat(item / 10000, needDecimal) + $t('$tenThousandYen')
      } else if (item >= 950) {
        const needDecimal = Math.floor((item / 1000) * 10) % 10 !== 0 ? 1 : 0
        return numFormat(item / 1000, needDecimal) + $t('$thousandYen')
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
      download,
      mResize,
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
