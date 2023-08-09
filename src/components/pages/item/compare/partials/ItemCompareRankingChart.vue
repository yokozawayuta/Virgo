<template>
  <ChartFrame
    :chartId="chartId"
    @resize="mResize"
    @download="emitDownload"
    :collapse="true"
    class="q-mb-lg"
  >
    <template #title>
      <q-icon name="fas fa-list"></q-icon>
      {{ $t('$splineChart') }}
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
      <div v-loading="loading">
        <div class="chart-title">
          {{ title }}
        </div>
        <div :id="chartId" :style="styleHeight"></div>
      </div>
    </template>
  </ChartFrame>
</template>
<script>
import { defineComponent, reactive, toRefs, watch, inject } from 'vue'
import { useRoute } from 'vue-router'

import { $t } from 'src/boot/i18n'
import store from 'src/store/index.js'
import { useChart } from 'src/util/chart.js'

import { ChartFrame, NButton } from 'src/components/'

export default defineComponent({
  name: 'RankingChart',
  components: {
    ChartFrame,
    NButton
  },
  provides: [],
  props: {
    loading: {
      default: false
    }
  },
  emits: ['download'],
  injects: ['trendRankResult'],
  setup(prop, { emit }) {
    const route = useRoute()
    const state = reactive({
      market: route.query?.Cpage || 'rakuten',
      title: $t('$daily') + $t('$ranking'),
      showNoData: false,
      chartId: 'rankline',
      styleHeight: { height: 'auto', minHeight: '550px' },
      result: inject('trendRankResult'),
      max: 0,
      option: {
        xAxis: { data: [], axisLabel: { rotate: 45 } },
        series: []
      }
    })

    const symbols = ['circle', 'square', 'diamond', 'triangle', 'triangle-down']

    const generateChart = () => {
      console.log(state.result)
      const list = state.result.list
      const dates = state.result.dates

      const symbolSizes = []
      dates?.forEach((_) => {
        symbolSizes.push('7')
      })

      const xAxisDate = []
      dates.forEach((item) => {
        xAxisDate.push(item)
      })
      state.option.xAxis.data = xAxisDate

      const all = []

      list?.forEach((item, index) => {
        item?.category_rank.forEach((i, index2) => {
          const data = []
          i.trend.forEach((item3, index3) => {
            if (item3.rank > state.max) {
              state.max = item3.rank
            }
            const rank = item3.rank === 0 ? 1005 : item3.rank
            data.push(rank)
          })

          all.push({
            name:
              list[index].info.compare_title + '...(' + i.cid_path_title + ')',
            data,
            type: 'line',
            z: 999,
            symbol: symbols[index],
            symbolSize: (_, param) => {
              return symbolSizes[param.dataIndex]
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
      })

      state.option.series = all

      setOption(lineBaseOption)
      mergeOption(state.option)
      const mergedOption = getOption()
      mergedOption.tooltip = {
        trigger: 'axis',
        axisPointer: {
          type: 'shadow'
        },
        textStyle: {
          color: 'black'
        },
        formatter: (params) => {
          const date = params[0].axisValue
          let html = `<div style="color:black; font-weight:700; font-size: 12px;"><div>${date}:</div><table>`
          params.forEach((item) => {
            html += `<tr><td style="color:${item.color}">${item.seriesName}</td>
            <td style="width:30px">&nbsp;</td>
            <td align="right">${
              item.data <= 1000 ? `${item.data}位` : '圏外'
            }</td></tr>`
          })
          html += '</table></div>'
          return html
        }
      }

      const normalLegend = {
        show: true,
        bottom: '10',
        textStyle: {
          fontSize: 10,
          fontWeight: 'bold'
        }
      }
      const noLegend = {
        show: false
      }

      mergedOption.legend =
        state.option.series?.length > 29 ? noLegend : normalLegend
      const bottomMargin = () => {
        if (state.option.series?.length > 29) {
          return '10px'
        } else if (state.option.series?.length > 14) {
          return '120px'
        } else if (state.option.series?.length > 9) {
          return '100px'
        } else {
          return '80px'
        }
      }
      mergedOption.grid.bottom = bottomMargin()

      const fitHeight = () => {
        if (state.option.series?.length > 29) {
          return { height: 'auto', minHeight: '550px' }
        } else if (state.option.series?.length > 14) {
          return { height: 'auto', minHeight: '550px' }
        } else if (state.option.series?.length > 9) {
          return { height: 'auto', minHeight: '550px' }
        } else {
          return { height: '400px', minHeight: '400px' }
        }
      }
      state.styleHeight = fitHeight()

      const isSaturday = (day) => new Date(day).getDay() === 6
      const isSunday = (day) => new Date(day).getDay() === 0
      mergedOption.xAxis.axisLabel.color = (day) => {
        if (isSunday(day)) {
          return '#FF7113'
        } else if (isSaturday(day)) {
          return '#2B5FCB'
        } else {
          return '#666666'
        }
      }

      mergedOption.yAxis = [
        {
          type: 'value',
          inverse: true,
          min: 1,
          max: state.max,
          name: $t('$daily') + $t('$ranking'),
          position: 'left',
          nameLocation: 'middle',
          nameGap: 35,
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
        }
      ]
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

    const trim = (str, length) => {
      if (str.length > length) {
        const trimmedString = str.substr(0, length)
        return trimmedString + '...'
      } else {
        return str
      }
    }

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
        id: 'rankline',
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
      legend: { show: true },
      grid: {
        left: '30px',
        right: '0.5%',
        top: '3%',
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
        backgroundColor: 'rgba(235,235,235,0.8)',
        borderColor: 'rgba(235,235,235,0.8)'
      }
    }

    return {
      lineBaseOption,
      trim,
      mResize,
      generateChart,
      emitDownload,
      getAllAuthPro,
      ...toRefs(state)
    }
  }
})
</script>
