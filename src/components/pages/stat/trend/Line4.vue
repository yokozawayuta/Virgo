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
          {{ $t('$trend_line11') }}
        </div>
      </template>
      <template #content>
        <div class="total" v-if="!isTg">
          {{
            showType === 'sales'
              ? $t('$trend_line12')
              : isEnt
              ? $t('$trend_line14')
              : $t('$trend_line13')
          }}
        </div>
        <div class="total" v-else>
          {{ $t('$maker5') }}
        </div>
        <div
          :id="chartId + 'line4'"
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

import { $t } from '@/boot/i18n'
import ChartFrame from '@/components/ChartFrame'
import { symbolList } from '@/pages/stat/component/lineSymbol.js'
import { useChart } from '@/util/chart.js'
import { formatHeaderLabel } from '@/util/date'
import { numFormat, addPercent, getXox } from '@/util/numFormat.js'

export default {
  name: 'Line4',
  components: {
    ChartFrame
  },
  props: {
    data: {},
    showType: {},
    isEnt: {}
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
        id: state.chartId + 'line4',
        unitType: props.showType === 'sales' ? 'sales' : 'num'
      })

    const option = {
      tooltip: {
        trigger: 'axis',
        formatter: function (params) {
          const title = `<div class="toolTip-title">${params[0].name}</div>`
          let data = '<table>'
          params.forEach((item, index) => {
            if (state.legend[index].isActive) {
              data =
                data +
                `<tr><td style="color:${item.color}">${
                  item.seriesName
                }:</td><td class="right">${
                  props.showType === 'sales'
                    ? numFormat(item.data.value / 1000) + $t('$trend_bar4')
                    : numFormat(item.data.value) + $t('$trend_bar5')
                }</td><td>${$t('$trend_line9')}${
                  item.data.sales_dod
                }</td><td>${$t('$trend_line10')}${
                  item.data.sales_yoy
                }</td></tr>`
            }
          })
          data = data + '</table>'
          const html =
            '<div class="toolTip-table-div">' + title + data + '</div>'
          return html
        }
      },
      grid: {
        bottom: '15%'
      },
      xAxis: { data: [] },
      yAxis: {},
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
        const legendTmp = {
          title: item.title,
          isActive: index < 10,
          name: item.title
        }
        legend.push(legendTmp)

        const trend = item.trend
        const trendArr = []
        trend.forEach((trendData) => {
          trendArr.push({
            value: props.showType === 'sales' ? trendData.sales : trendData.num,
            sales_yoy: addPercent(numFormat(getXox(trendData.sales_yoy, '-'))),
            sales_dod: addPercent(numFormat(getXox(trendData.sales_dod, '-')))
          })
          if (!xAxisHasGened) {
            const formatted = formatHeaderLabel(trendData.date)
            xAxisData.push(formatted)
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
      const div = document.getElementById(state.chartId + 'line4')
      div.style.height = div.style.height.replace('px', '') * 1 + height + 'px'
      setOption(mergedOption)
      init()
    }

    onMounted(() => {
      const { legend, seriesData, xAxisData } = geneData()
      option.series = seriesData
      option.xAxis.data = xAxisData
      option.yAxis.name =
        props.showType === 'sales' ? $t('$asinSalesUnit') : $t('$trend_table8')
      option.yAxis.nameRotate = 90
      option.yAxis.nameLocation = 'middle'
      option.yAxis.boundaryGap = false
      option.grid.left = 60
      state.legend = legend

      mergeOption(option)

      const mergedOption = getOption()
      mergedOption.legend.show = true
      mergedOption.legend.bottom = 20
      mergedOption.legend.itemHeight = 8
      mergedOption.legend.itemWidth = 14

      mergedOption.legend.selected = {}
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
}

.total {
  font-size: 16px;
  font-weight: 600;
  padding-top: 20px;
  text-align: center;
}
</style>
