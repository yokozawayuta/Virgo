<template>
  <div :id="chartId + 'line'" style="height: 400px" v-if="!showNoData"></div>
  <div v-else class="showNoData">{{ $t('$noData') }}</div>
</template>
<script>
import { reactive, onMounted, toRefs } from 'vue'

import { useChart } from 'src/util/chart.js'

import { symbolList } from 'src/pages/stat/component/lineSymbol.js'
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
        formatter: function (params) {}
      },
      grid: {
        bottom: 40,
        left: 80
      },
      xAxis: { data: [] },
      yAxis: {
        inverse: true
      },
      series: [],
      dataZoom: [
        {
          type: 'inside',
          start: 0,
          end: 20
        },
        {
          start: 0,
          end: 20
        }
      ]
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
          if (!xAxisHasGened) {
            xAxisData.push(trendData.date)
          }
        })
        xAxisHasGened = true
        seriesData.push({
          name: list[key],
          data: trendArr,
          ...symbolList[index % 5]
        })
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
      mergeOption(option)

      const mergedOption = getOption()

      mergedOption.animation = false
      setOption(mergedOption)
      init()
    })
    return {
      ...toRefs(state),
      resize
    }
  }
}
</script>
<style lang="scss" scoped></style>
