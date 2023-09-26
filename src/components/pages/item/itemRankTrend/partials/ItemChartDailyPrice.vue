<template>
  <div>
    <ChartFrame
      :chartId="chartId"
      @resize="mResize"
      @download="emitDownload"
      :collapse="true"
    >
      <template #title>
        <div class="title">
          <font-awesome-icon :icon="['fas', 'chart-line']" class="b-mr-10" />
          {{ $t('$price2') + '/' + $t('$point') }}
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
          <div class="q-pt-md"></div>
          <div :id="chartId + 'line2'" :style="styleHeight"></div>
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
import { numFormat } from 'src/util/numFormat'

import ChartFrame from 'src/components/ChartFrame'
import NButton from 'src/components/NButton'

export default defineComponent({
  name: 'NewLineChart',
  components: {
    ChartFrame,
    NButton
  },
  props: {
    data: {},
    type: {}
  },
  emits: ['download'],
  setup(prop, { emit }) {
    const route = useRoute()
    const state = reactive({
      market: route.query.Cpage || 'rakuten',
      title: $t('$daily') + $t('$salesIndexUnitOfThousandYen'),
      showNoData: false,
      chartId: 'day',
      styleHeight: { height: '400px', minHeight: '400px' },
      max: 0,
      option: {
        xAxis: { data: [] },
        yAxis: {},
        series: []
      }
    })
    const { mergeOption, init, resize, getOption, setOption, getMyChart } =
      useChart({
        type: 'line',
        id: 'dayline2',
        unitType: 'sales'
      })
    const generateChart = () => {
      const hasAds = []
      prop.data.ad_count?.forEach((item) => {
        hasAds.push(item.value)
      })

      const hasRename = []
      prop.data.title_change?.forEach((item) => {
        hasRename.push(item.value)
      })
      const superDeal = []
      prop.data.super_deal?.forEach((item) => {
        superDeal.push(item.value)
      })
      const hasInventory = []
      prop.data.inventory?.forEach((item, index) => {
        if (item.value < 1) {
          if (
            prop.data.category_rank[prop.data.category_rank.length - 1]?.trend[
              index
            ].rank < 1
          ) {
            hasInventory.push(0)
          } else {
            hasInventory.push(1)
          }
        } else {
          hasInventory.push(item.value)
        }
      })
      const colorArr =
        prop.data.inventory?.map((item, index) => {
          const color =
            item.value < 1 &&
            prop.data.category_rank[prop.data.category_rank.length - 1]?.trend[
              index
            ].rank < 1
              ? '#EEEEEE'
              : 'transparent'
          return color
        }) || []
      // const hasInventoryColor =
      //   prop.data.inventory?.map((item, index) => {
      //     const color = item.value < 1 ? '#EEEEEE' : 'transparent'
      //     return [{ xAxis: index }, { xAxis: index + 1, itemStyle: { color } }]
      //   }) || []

      // const yahooInventoryColor =
      //   prop.data.inventory?.map((item, index) => {
      //     const color = item.value < 1 ? '#EEEEEE' : 'transparent'
      //     return [{ xAxis: index }, { xAxis: index + 1, itemStyle: { color } }]
      //   }) || []

      const symbolSizes = []
      prop.data.ad_count?.forEach((item, index) => {
        if (prop.data.title_change[index].value > 0 && item.value > 0) {
          symbolSizes.push('16')
        } else if (prop.data.title_change[index].value > 0 || item.value > 0) {
          symbolSizes.push('12')
        } else {
          symbolSizes.push('8')
        }
      })

      const priceData = []
      prop.data.price.forEach((item) => {
        priceData.push(item.value)
      })
      state.option.xAxis.splitArea = {
        show: true,
        interval: 0,
        areaStyle: {
          color: colorArr
          // 这里重点，用于设置颜色的数组，
          // （有了这个属性，那我们完全可以自己在根据某些条件来生成这样一个数组）
        }
      }
      state.option.series.push({
        name: $t('$price2'),
        data: priceData,
        z: 999,
        yAxisIndex: 0,
        interval: 0,
        symbol: 'circle',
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
        },
        // markArea: {
        //   data:
        //     state.market === 'rakuten'
        //       ? hasInventoryColor
        //       : yahooInventoryColor,
        //   emphasis: {
        //     itemStyle: {
        //       color: 'inherit'
        //     }
        //   }
        // },
        grid: {
          backgroundColor: '#f5f5f5'
        }
      })

      prop.data.dates.forEach((item) => {
        state.option.xAxis.data.push(item)
      })

      const pointData = []
      console.log(prop.data.point)
      prop.data.point.forEach((item) => {
        pointData.push(item.value)
        if (item.value > state.max) {
          state.max = item.value
        }
      })
      state.option.series.push({
        name: $t('$point'),
        data: pointData,
        yAxisIndex: 1,
        z: 999,
        symbol: 'square',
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

      setOption(lineBaseOption)
      mergeOption(state.option)
      const mergedOption = getOption()
      mergedOption.yAxis = [
        {
          name: $t('$price2') + '(' + $t('$yen') + ')',
          type: 'value',
          position: 'left',
          nameLocation: 'middle',
          nameGap: 70,
          nameRotate: 90,
          minInterval: 1,
          axisLabel: {
            color: '#000',
            fontStyle: 'normal',
            fontWeight: 'normal',
            fontFamily: 'Helvetica',
            fontSize: 11
          }
        },
        {
          name: $t('$point') + '(' + $t('$multiple') + ')',
          type: 'value',
          min: 0,
          max: state.max + 5,
          position: 'right',
          nameLocation: 'middle',
          nameGap: 30,
          nameRotate: -90,
          axisLabel: {
            color: '#000',
            fontStyle: 'normal',
            fontWeight: 'normal',
            fontFamily: 'Helvetica',
            fontSize: 11
          },
          splitLine: {
            show: false
          }
        }
      ]

      mergedOption.tooltip = {
        trigger: 'axis',
        axisPointer: {
          type: 'shadow'
        },
        textStyle: {
          color: 'black'
        },
        backgroundColor: 'rgba(255,255,255,0.8)',
        borderColor: 'rgba(255,255,255,0.8)',
        formatter: (params) => {
          const date = params[0].axisValue
          const ads =
            hasAds[params[0].dataIndex] > 0 ? $t('$with') : $t('$without')
          const rename =
            hasRename[params[0].dataIndex] > 0 ? $t('$with') : $t('$without')
          const inventory =
            hasInventory[params[0].dataIndex] > 0 ? $t('$with') : $t('$without')

          let html = `<div style="color:black; font-weight:700; font-size: 12px;"><div>${date}:</div><table>`
          params.forEach((item) => {
            html += `<tr><td style="color:${item.color}">${item.seriesName}</td>
            <td style="width:5px">&nbsp;</td>
            <td align="right" style="font-size: 14px;">${numFormat(item.data)}${
              item.seriesName === $t('$price2') ? $t('$yen') : $t('$multiple')
            }</td></tr>`
          })
          if (hasAds[params[0].dataIndex] > 0) {
            html += `<tr><td style="font-weight: bold;">
              ${$t('$advertisement')}
              </td>
              <td style="width:5px">&nbsp;</td>
              <td align="right">${ads}</td></tr>`
          }
          if (hasRename[params[0].dataIndex] > 0) {
            html += `<tr><td style="font-weight: bold;">
              ${$t('$trackTypeTitle')}
              </td>
              <td style="width:5px">&nbsp;</td>
              <td align="right">${rename}</td></tr>`
          }
          if (hasInventory[params[0].dataIndex] < 1) {
            html += `<tr><td style="font-weight: bold;">
              ${$t('$inventory')}
              </td>
              <td style="width:5px">&nbsp;</td>
              <td align="right">${inventory}</td></tr>`
          }
          if (superDeal[params[0].dataIndex] > 0) {
            html += `<tr><td style="font-weight: bold;">
              ${$t('$shop_detail_17')}
              </td>
              <td style="width:5px">&nbsp;</td>
              <td align="right"></td></tr>`
          }
          html += '</table></div>'
          return html
        }
      }

      mergedOption.legend = {
        bottom: '10',
        textStyle: {
          fontWeight: 'bold'
        }
      }
      mergedOption.xAxis.labels = {
        step: 1,
        rotation: -45
      }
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
      legend: {
        show: false,
        textStyle: {
          fontWeight: 'bold'
        }
      },
      grid: {
        left: '110',
        right: '60',
        top: '5%',
        bottom: '90'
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

    return {
      lineBaseOption,
      getAllAuthPro,
      mResize,
      emitDownload,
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
