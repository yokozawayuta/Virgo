<template>
  <div>
    <ChartFrame
      :chartId="chartId"
      @resize="resize"
      @download="emitDownload"
      :collapse="true"
    >
      <template #title>
        <div class="title">
          <font-awesome-icon :icon="['fas', 'chart-line']" class="b-mr-10" />
          {{ segmentTypeMap[segmentType] + $t('$trend_line1') }}
        </div>
      </template>
      <template #content>
        <div
          :id="chartId + 'line1'"
          style="height: 300px"
          v-if="!showNoData"
        ></div>
        <div v-else class="showNoData">{{ $t('$noData') }}</div>
      </template>
    </ChartFrame>
  </div>
</template>
<script>
import { reactive, toRefs, onMounted } from 'vue'

import { cloneDeep } from 'lodash'

import { symbolList } from '../../component/lineSymbol.js'

import { $t } from '@/boot/i18n'
import ChartFrame from '@/components/ChartFrame'
import { useChart } from '@/util/chart.js'
import { numFormat } from '@/util/numFormat.js'

export default {
  name: 'Line1',
  components: {
    ChartFrame
  },
  props: {
    data: {},
    segmentType: {},
    showType: {}
  },
  emits: ['emit'],
  setup(props, { emit }) {
    const state = reactive({
      showNoData: false,
      chartId: 'trend',
      legend: [],
      segmentTypeMap: {
        category: $t('$trend_tablep4'),
        maker: $t('$trend_tablep5'),
        gender: $t('$trend_tablep6'),
        price_segment: $t('$trend_tablep7'),
        brand: $t('$trend_tablep8')
      }
    })

    const {
      mergeOption,
      init,

      resize,
      getOption,
      setOption,
      getMyChart
    } = useChart({
      type: 'line',
      id: state.chartId + 'line1',
      unitType: props.showType
    })

    const option = {
      tooltip: {
        trigger: 'item',
        // confine: true,
        formatter: function (params) {
          const title = `<div class="toolTip-title">${params.name}</div>`
          const data = `
                        <table>
                          <tbody>
                           <tr>
                            <td style="color:${params.color}">${
            params.seriesName
          }:</td>
                            <td>${getTooltipText(params.data)}</td>
                            </tr>
                            </tbody>
                        </table>`
          const html =
            '<div class="toolTip-table-div">' + title + data + '</div>'
          return html
        }
      },
      xAxis: { data: [] },
      series: []
    }

    function getMondayOfISOWeek(year, week) {
      const jan4 = new Date(Date.UTC(year, 0, 4))
      const dayOfWeek = jan4.getUTCDay() === 0 ? 7 : jan4.getUTCDay()
      const monday = new Date(jan4)
      monday.setUTCDate(jan4.getUTCDate() - (dayOfWeek - 1) + (week - 1) * 7)
      return monday
    }

    function fmt(d) {
      const m = d.getUTCMonth() + 1
      const day = d.getUTCDate()
      return `${m}/${day}`
    }

    function geneData() {
      const legend = []
      const seriesData = []
      const xAxisData = []
      let xAxisHasGened = false
      const list = cloneDeep(props.data.list)
      if (props.segmentType === 'maker') {
        if (props.data.total_data) {
          list.push(props.data.total_data.other_sum)
        }
      }
      const nameMap = {}
      list.forEach((item, index) => {
        if (nameMap[item.title]) {
          nameMap[item.title]++
          item.title = item.title + nameMap[item.title]
        } else {
          nameMap[item.title] = 1
        }
        legend.push({
          title: item.title,
          isActive: index < 10,
          name: item.title
        })

        const trend = item.trend
        const trendArr = []
        trend.forEach((trendData) => {
          trendArr.push(trendData[props.showType])
          if (!xAxisHasGened) {
            // 月
            if (/^\d{4}-\d{2}$/.test(trendData.date)) {
              return xAxisData.push(trendData.date)
            }
            // 週
            if (/^\d{4}-\d{2}-\d{2}$/.test(trendData.date)) {
              return xAxisData.push(trendData.date)
            }
            // 週番号
            if (/^\d{6}$/.test(trendData.date)) {
              const str = String(trendData.date)
              const year = +str.slice(0, 4) // 2025
              const week = +str.slice(4) // 19
              const start = getMondayOfISOWeek(year, week)
              const end = new Date(start)
              end.setUTCDate(start.getUTCDate() + 6) // 日曜
              const label = `${fmt(start)}~${fmt(end)}`
              return xAxisData.push(label)
            }
          }
        })
        xAxisHasGened = true
        seriesData.push({
          name: item.title,
          data: trendArr,
          ...symbolList[index % 5]
        })
      })

      return {
        legend,
        seriesData,
        xAxisData
      }
    }
    function emitDownload(type) {
      emit('download', type)
    }
    function getLegendHeight() {
      const mychart = getMyChart()
      const legendModel = mychart.getModel().getComponent('legend')
      const legendView = mychart.getViewOfComponentModel(legendModel)
      const { height } = legendView.group.getBoundingRect()
      return height + 40
    }
    function resizeLegendPosition() {
      const mergedOption = getOption()
      const height = getLegendHeight()
      mergedOption.grid.bottom = height
      mergedOption.grid.left = 80
      const div = document.getElementById(state.chartId + 'line1')
      div.style.height = div.style.height.replace('px', '') * 1 + height + 'px'
      setOption(mergedOption)
      init()
    }
    onMounted(() => {
      const { legend, seriesData, xAxisData } = geneData()
      option.series = seriesData
      option.xAxis.data = xAxisData
      state.legend = legend

      mergeOption(option)

      const mergedOption = getOption()

      mergedOption.legend.selected = {}
      mergedOption.legend.show = true
      mergedOption.legend.bottom = 20
      mergedOption.legend.itemHeight = 8
      mergedOption.legend.itemWidth = 14
      state.legend.forEach((item) => {
        mergedOption.legend.selected[item.title] = item.isActive
      })
      mergedOption.animation = false
      mergedOption.yAxis = {
        ...mergedOption.yAxis,
        name:
          props.showType === 'sales'
            ? $t('$sales')
            : props.showType === 's_item_count'
            ? $t('$sku')
            : $t('$trend_index11'),
        nameRotate: 90,
        nameLocation: 'middle',
        boundaryGap: false
      }
      setOption(mergedOption)
      init()
      const mychart = getMyChart()
      mychart.on('finished', () => {
        resizeLegendPosition()
      })
    })

    function getTooltipText(value) {
      if (props.showType === 'sales') {
        return numFormat(value / 1000) + $t('$trend_bar4')
      } else if (props.showType === 's_item_count') {
        return numFormat(value) + $t('$sku_unit')
      } else {
        return numFormat(value) + $t('$trend_bar5')
      }
    }
    return {
      ...toRefs(state),

      resize,
      emitDownload
    }
  }
}
</script>
<style scoped lang="scss">
.title {
  align-items: center;
  display: flex;

  .tooltip {
    height: 45px;
    vertical-align: middle;

    :deep(.q-icon) {
      color: white !important;
    }
  }
}
</style>
