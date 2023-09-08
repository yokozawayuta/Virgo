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
          {{ $t('$trend_line3') }}
        </div>
      </template>
      <template #content>
        <div
          :id="chartId + 'line2'"
          style="height: 400px"
          v-if="!showNoData"
        ></div>
        <div v-else class="showNoData">{{ $t('$noData') }}</div>
        <p>
          {{ $t('$trend_line4') }}
        </p>
      </template>
    </ChartFrame>
  </div>
</template>
<script>
import { reactive, toRefs, onMounted } from 'vue'

import { $t } from 'src/boot/i18n'
import { useChart } from 'src/util/chart.js'
import {
  numFormat,
  getXox,
  addPercent,
  getUpOrDown
} from 'src/util/numFormat.js'

import ChartFrame from 'src/components/ChartFrame'

import { symbolList } from '../../component/lineSymbol.js'
export default {
  name: 'Line2',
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
      legend: []
    })

    const { mergeOption, init, resize, getOption, setOption, getMyChart } =
      useChart({
        type: 'line',
        id: state.chartId + 'line2'
      })

    const option = {
      tooltip: {
        // trigger: 'axis',
        // confine: true,
        formatter: function (params) {
          const title = `<div class="toolTip-title">${params.name}</div>`
          let data = `<table>
                        <tr>
                          <td style="color:${params.color}">${
            params.seriesName
          }</td>
                          <td>${$t('$trend_line5')}:
                          <span class="${params.data.valueSign}">
                            ${params.data.yoy}
                          </span>
                          </td>
                        </tr>
                       `
          if (Object.prototype.hasOwnProperty.call(params.data, 'avg')) {
            data =
              data +
              `<tr>
                    <td>${$t('$trend_line6')}</td>
                    <td >${$t('$trend_line5')}:
                       <span class="${params.data.avgSign}">
                             ${params.data.avg}
                    </span>
                    </td>
                </tr>
            `
          }
          if (Object.prototype.hasOwnProperty.call(params.data, 'diff')) {
            data =
              data +
              ` <tr>
                  <td>${$t('$trend_line7')}</td>
                   <td >${$t('$trend_line5')}:
                    <span class="${params.data.diffSign}">
                    ${params.data.diff}
                    </span>
                   </td>
              </tr>
          `
          }
          data = data + ' </table>'
          const html =
            '<div class="toolTip-table-div">' + title + data + '</div>'
          return html
        }
      },
      grid: {
        left: 100
      },
      xAxis: { data: [] },
      series: []
    }

    function geneData() {
      const legend = []
      const seriesData = []
      const xAxisData = []
      let xAxisHasGened = false
      const list = props.data.list
      const avg = props.data.total_data.avg
      const dateStart = props.data.growth_date_start
      const nameMap = {}

      list.forEach((item, index) => {
        if (nameMap[item.title]) {
          item.title = nameMap[item.title]++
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

        trend.forEach((trendData, date) => {
          if (
            new Date(trendData.date).getTime() >= new Date(dateStart).getTime()
          ) {
            const avgTrend = avg.trend
            trendArr.push({
              value: getXox(trendData[props.showType + '_yoy'], ''),
              yoy: addPercent(
                numFormat(getXox(trendData[props.showType + '_yoy'], 0), 2)
              ),
              valueSign: getUpOrDown(trendData[props.showType + '_yoy']),
              avg: addPercent(
                numFormat(getXox(avgTrend[date][props.showType + '_yoy'], 0), 2)
              ),
              avgSign: getUpOrDown(avgTrend[date][props.showType + '_yoy']),
              diff: addPercent(
                numFormat(
                  getXox(trendData[props.showType + '_yoy'], 0) -
                    getXox(avgTrend[date][props.showType + '_yoy'], 0),
                  2
                )
              ),
              diffSign: getUpOrDown(
                getXox(trendData[props.showType + '_yoy']) -
                  getXox(avgTrend[date][props.showType + '_yoy'])
              )
            })
            if (!xAxisHasGened) {
              xAxisData.push(trendData.date)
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

      legend.push({
        title: $t('$trend_line6'),
        name: $t('$trend_line6'),
        isActive: true,
        color: '#000'
      })

      const trendArr = []
      avg.trend.forEach((trendData) => {
        if (
          new Date(trendData.date).getTime() >= new Date(dateStart).getTime()
        ) {
          trendArr.push({
            value: getXox(trendData[props.showType + '_yoy'], ''),
            yoy: addPercent(
              numFormat(getXox(trendData[props.showType + '_yoy'], 0), 2)
            ),
            valueSign: getUpOrDown(trendData[props.showType + '_yoy'])
          })
        }
      })
      seriesData.push({
        name: $t('$trend_line6'),
        data: trendArr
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
      const div = document.getElementById(state.chartId + 'line2')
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

      mergedOption.series[option.series.length - 1].itemStyle = {
        normal: { color: '#000', lineStyle: { type: 'dotted', width: 4 } }
      }

      mergedOption.yAxis.axisLabel.formatter = function (item) {
        let data = numFormat(item, 2)
        data = data.replace('.00', '')
        return data + '%'
      }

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
        name: $t('$trend_line15'),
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

p {
  font-size: 12px;
  font-weight: 500;
  margin-left: 10px;
}
</style>
