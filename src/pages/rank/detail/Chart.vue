<template>
  <div class="my-tab-link-container" style="margin-top: 5px">
    <div class="link-arrow">Daily</div>
  </div>
  <div
    :id="chartId + 'line'"
    style="
      background: white;
      border: 1px solid #eee;
      height: 600px;
      margin: 0;
      position: relative;
    "
    v-if="!showNoData"
  ></div>
  <div v-else class="showNoData">{{ $t('$noData') }}</div>
</template>
<script>
import { reactive, onMounted, toRefs } from 'vue'

import { cloneDeep } from 'lodash'

import { useChart } from 'src/util/chart.js'

import { calChartAxis } from 'src/pages/dashboard/shopCategory/calChartAxis.js'

export default {
  name: 'RankLine',
  components: {},
  props: {
    data: {}
  },
  emits: ['download'],
  setup(props, { emit }) {
    const state = reactive({
      showNoData: false,
      chartId: 'rank'
    })

    const { mergeOption, init, resize, getOption, setOption } = useChart({
      type: 'line',
      id: state.chartId + 'line'
    })

    const option = {
      tooltip: {
        trigger: 'axis',
        formatter: function (params) {
          const date = `<div class="toolTip-title">${
            params?.[0]?.axisValue || ''
          }</div>`
          let data = '<table>'
          params.forEach((item, index) => {
            data =
              data +
              `<tr><td style="color:${item.color}">${
                item.seriesName
              }:</td><td class="right">${item.value || ''}</td></tr>`
          })
          data = data + '</table>'
          const html =
            '<div class="toolTip-table-div">' + date + data + '</div>'
          return html
        }
      },
      grid: {
        bottom: 140,
        left: 80,
        right: 80
      },
      legend: { show: true, bottom: 20 },
      xAxis: { data: [] },
      yAxis: {
        inverse: true,
        min: 1,
        minInterval: 1
      },
      series: [],
      dataZoom: [
        {
          type: 'inside',
          start: 80,
          end: 100
        },
        {
          start: 80,
          end: 100,
          bottom: 100
        }
      ]
    }

    const maxState = {
      rankMax: 0,
      priceMax: 0
    }
    function geneData() {
      const seriesData = []
      const xAxisData = []
      let xAxisHasGened = false
      const list = props.data.rank_infos.category

      Object.keys(list).forEach((key, index) => {
        const trend = props.data.rank_infos.rank
        const trendArr = []
        trend.forEach((trendData) => {
          const rankKey = key.replace('name', 'rank')
          trendArr.push({
            value: trendData[rankKey]
          })
          if (trendData[rankKey] > maxState.rankMax) {
            maxState.rankMax = trendData[rankKey]
          }

          if (!xAxisHasGened) {
            xAxisData.push(trendData.date)
          }
        })
        xAxisHasGened = true
        seriesData.push({
          name: list[key],
          data: trendArr,
          yAxisIndex: '0',
          symbol: 'circle',
          symbolSize: 7
        })
      })

      const trend = props.data.rank_infos.rank
      const trendArr = []
      trend.forEach((trendData) => {
        trendArr.push({
          value: trendData.price
        })

        if (trendData.price > maxState.priceMax) {
          maxState.priceMax = trendData.price
        }
      })

      seriesData.push({
        name: '価格',
        data: trendArr,
        symbol: 'rect',
        symbolSize: 7,
        yAxisIndex: '1'
      })
      return {
        seriesData,
        xAxisData
      }
    }

    onMounted(() => {
      const { seriesData, xAxisData } = geneData()
      option.series = seriesData
      option.xAxis.data = xAxisData
      option.yAxis.name = 'ランキング'
      option.yAxis.nameRotate = 90
      option.yAxis.nameLocation = 'middle'
      option.yAxis.boundaryGap = false
      option.grid.left = 80
      option.grid.right = 80
      mergeOption(option)

      const mergedOption = getOption()

      const yAxis = mergedOption.yAxis

      mergedOption.yAxis = [cloneDeep(yAxis), cloneDeep(yAxis)]
      mergedOption.yAxis[1].inverse = false
      mergedOption.yAxis[1].name = '価格'
      mergedOption.yAxis[1].nameTextStyle = {
        padding: [60, 0, 0, 0]
      }

      const yAxisIntervalConfigArr = calChartAxis(
        maxState.rankMax,
        maxState.priceMax
      )

      mergedOption.yAxis[0].min = 0
      mergedOption.yAxis[0].max = yAxisIntervalConfigArr[0].max
      mergedOption.yAxis[0].interval = yAxisIntervalConfigArr[0].interval
      mergedOption.yAxis[1].min = 0
      mergedOption.yAxis[1].max = yAxisIntervalConfigArr[1].max
      mergedOption.yAxis[1].interval = yAxisIntervalConfigArr[1].interval

      mergedOption.animation = false
      setOption(mergedOption)
      init()
      window.onresize = () => {
        resize()
      }
    })

    return {
      ...toRefs(state),
      resize
    }
  }
}
</script>
<style lang="scss" scoped>
.link-arrow {
  background: white;
  border: 1px solid #eee;
  border-bottom: unset;
  bottom: -4px;
  font-size: 15px;
  height: 38px;

  /* padding: 2px; */

  /* padding-left: 16px; */
  line-height: 38px;
  position: relative;
  text-align: center;
  width: 115px;
  z-index: 999;
}

.link-arrow::after {
  background: white;
  border-bottom: 1px solid white;
  border-right: 1px solid #eee;
  content: '';
  display: inline-block;
  height: 35px;
  position: absolute;
  right: -9px;
  top: 0;
  transform: skew(18deg);
  width: 20px;
  z-index: 99;
}
</style>
