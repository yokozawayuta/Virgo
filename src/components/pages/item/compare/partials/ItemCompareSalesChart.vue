<template>
  <ResultFrame>
    <div class="q-mb-md">
      <ChartFrame :chartId="chartId" @resize="mResize" :collapse="true">
        <template #title>
          <font-awesome-icon :icon="['fas', 'chart-line']" class="b-mr-10" />
          {{ $t('$trend_tablep2') }}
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
          <div v-loading2="loading">
            <div class="chart-title">
              {{ title }}
            </div>
            <div
              :id="salesId"
              :style="{ height: '500px', minHeight: '500px' }"
            ></div>
          </div>
        </template>
      </ChartFrame>
    </div>
  </ResultFrame>
</template>
<script>
import { defineComponent, reactive, toRefs, watch, inject } from 'vue'
import { useRoute } from 'vue-router'

import { $t } from 'src/boot/i18n'
import store from 'src/store/index.js'
import { useChart } from 'src/util/chart.js'
import { formatSalesUnit } from 'src/util/numFormat'
import { numFormat } from 'src/util/numFormat.js'

import { ResultFrame, ChartFrame, NButton } from 'src/components/'

export default defineComponent({
  name: 'SalesChart',
  components: {
    ResultFrame,
    ChartFrame,
    NButton
  },
  provides: [],
  props: {
    loading: {}
  },
  emits: ['monthlySalesResult', 'download'],
  setup(prop, { emit }) {
    const route = useRoute()
    const state = reactive({
      market: route.query?.Cpage || 'rakuten',
      title: $t('$monthly') + $t('$trend_tablep2'),
      showNoData: false,
      chartId: 'month',
      salesId: 'compare_sales_id',
      result: inject('monthlySalesResult'),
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
                      )};font-size:14px;" >
                        ${seriesName}
                      </td>
                      <td style="color:#7E84A3;padding: 0 20px;">
                        ${data.shop_title || ''}

                      </td>
                      <td align="right">
                        <span style="font-size:14px;">
                        ${numFormat(
                          ((data.value || data) > 0 ? data.value || data : 0) /
                            1000
                        )}千円</span>
                      </td>
                      <td align="right">
                        <span style="font-weight:normal; font-size:8px; color:#666">
                          (${
                            data > 0 ? $t('$about') : ''
                          }${formatSalesUnitModify(
                  (data.value || data) > 0 ? data.value || data : 0
                )})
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
      const dates = state.result?.dates
      const list = state.result?.list
      const topSum = state.result?.total_data.top_sum.trend

      const myDate = []
      dates?.forEach((i) => {
        myDate.push(i)
      })
      state.option.xAxis.data = myDate

      const all = []

      const isManyLine = () => {
        return list.length > 2
      }
      list?.forEach((item, index) => {
        const data = []
        dates?.forEach((_, index) => {
          data.push({
            value: item.trend[index].sales,
            shop_title: trim(item.info.shop_title, 10)
          })
        })

        all.push({
          name: '商品' + (index + 1) + ':   ' + trim(item.info.item_title, 15),
          type: 'line',
          data,
          symbol: symbols[index],
          symbolSize: 10,
          z: 999,
          yAxisIndex: isManyLine() ? 0 : undefined,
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

      const sum = topSum?.map((item) => item.sales)
      all.push({
        name: '合計',
        type: 'bar',
        data: sum,
        z: 999,
        itemStyle: {
          color: 'rgba(63,144,237,0.2)'
        },
        yAxisIndex: isManyLine() ? 1 : 0,
        emphasis: {
          itemStyle: {
            borderColor: 'rgba(100, 100, 100, 0.3)',
            borderWidth: 0
          }
        }
      })

      state.option.series = all

      setOption(lineBaseOption)
      mergeOption(state.option)
      const mergedOption = getOption()

      mergedOption.legend = {
        show: true,
        bottom: '10',
        textStyle: {
          fontSize: 10,
          fontWeight: 'bold'
        },
        formatter: function (params) {
          return params + '\r\r\r\r\r\r'
        }
      }

      const bottomMargin = () => {
        if (state.option.series?.length >= 29) {
          return '240px'
        } else if (state.option.series?.length >= 14) {
          return '180px'
        } else if (state.option.series?.length >= 9) {
          return '120px'
        } else {
          return '100px'
        }
      }
      mergedOption.grid.bottom = bottomMargin()

      mergedOption.yAxis = [
        {
          type: 'value',
          name: $t('$monthly') + $t('$trend_tablep2'),
          position: 'left',
          nameLocation: 'middle',
          nameGap: 80,
          minInterval: 1,
          nameRotate: 90,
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
            fontSize: 12
          }
        }
      ]
      if (isManyLine()) {
        mergedOption.yAxis.push({
          type: 'value',
          name: '合計（棒グラフ）',
          position: 'right',
          nameLocation: 'middle',
          nameGap: 80,
          minInterval: 1,
          nameRotate: -90,
          axisLabel: {
            formatter: function (value) {
              return formatSalesUnit(value)
            },
            color: '#000',
            fontStyle: 'normal',
            fontWeight: 'normal',
            fontFamily: 'Helvetica',
            fontSize: 12
          },
          splitLine: {
            show: false
          }
        })
      }

      setOption(mergedOption)
      init()
    }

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

    const emitDownload = (type) => {
      emit('download', type)
    }

    const getAllAuthPro = (auth) => {
      return store.getters['example/getAllAuthPro'](auth)
    }

    const { mergeOption, init, resize, getOption, setOption, getMyChart } =
      useChart({
        type: 'line',
        id: state.salesId,
        unitType: 'sales'
      })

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
        minInterval: 1,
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
      legend: {},
      grid: {
        left: '120',
        right: '120',
        top: '3%',
        bottom: '1%'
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
      mResize,
      generateChart,
      emitDownload,
      getAllAuthPro,
      ...toRefs(state)
    }
  }
})
</script>
