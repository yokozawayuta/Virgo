<template>
  <div>
    <ChartFrame :chartId="chartId" @resize="resize" @download="emitDownload">
      <template #title>
        <div class="title">
          <font-awesome-icon :icon="['fas', 'chart-line']" class="b-mr-10" />
          {{ isTg ? $t('$maker3') : $t('$trend_line8') }}
        </div>
      </template>
      <template #content>
        <div v-if="isTg" class="total">{{ $t('$maker4') }}</div>
        <div
          :id="chartId + 'line3'"
          style="height: 400px"
          v-if="!showNoData"
        ></div>
        <div v-else class="showNoData">{{ $t('$noData') }}</div>
      </template>
    </ChartFrame>
  </div>
</template>
<script>
import { reactive, toRefs, onMounted } from 'vue'

import { $t } from 'src/boot/i18n'
import { useChart } from 'src/util/chart.js'
import { numFormat, addPercent, getXox } from 'src/util/numFormat.js'

import ChartFrame from 'src/components/ChartFrame'

import { symbolList } from '../../component/lineSymbol.js'

export default {
  name: 'Line3',
  components: {
    ChartFrame
  },
  props: {
    data: {},
    segmentType: { default: 'category' },
    isTg: {}
  },
  emits: ['download'],
  setup(props, { emit }) {
    const state = reactive({
      showNoData: false,
      chartId: 'trend',
      legend: []
    })

    const { mergeOption, init, resize, getOption, setOption, getMyChart } =
      useChart({
        type: 'line',
        id: state.chartId + 'line3',
        unitType: 'sales'
      })

    const option = {
      tooltip: {
        trigger: 'axis',
        // confine: true,
        formatter: function (params) {
          const title = `<div>${params[0].name}</div>`
          let data = '<table class="trend-table">'
          params.forEach((item) => {
            data =
              data +
              `<tr><td style="color:${item.color}">${
                item.seriesName
              }</td><td>:</td><td style="padding-left:20px">${$t(
                '$trend_line9'
              )}${item.data.sales_dod}</td><td style="padding-left:20px">${$t(
                '$trend_line10'
              )}${item.data.sales_yoy}</td></tr>`
          })
          data = data + '</table>'
          const html =
            '<div style="font-size:10px; font-weight: 700; color:#000">' +
            title +
            data +
            '</div>'
          return html
        }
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
        trend.forEach((trendData, index) => {
          trendArr.push({
            value: trendData.sales,
            sales_yoy: addPercent(numFormat(getXox(trendData.sales_yoy, '-'))),
            sales_dod: addPercent(numFormat(getXox(trendData.sales_dod, '-')))
          })
          if (!xAxisHasGened) {
            xAxisData.push(trendData.date)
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
      const div = document.getElementById(state.chartId + 'line3')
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
      mergedOption.yAxis.axisLabel.formatter = function (value) {
        return ''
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

.total {
  font-size: 16px;
  font-weight: 600;
  padding-top: 20px;
  text-align: center;
}
</style>
