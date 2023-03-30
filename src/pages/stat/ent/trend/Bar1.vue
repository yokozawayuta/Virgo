<template>
  <div>
    <ChartFrame :chartId="chartId" @resize="resize" @download="emitDownload">
      <template #title>
        <div class="title">
          <q-icon name="fas fa-chart-bar"></q-icon>
          総流通額推移
        </div>
      </template>
      <template #content>
        <div class="total">販売指数(合計{{ numFormat(data.summary.condition_total) }}個)</div>
        <div :id="chartId + 'bar'" style="height: 400px" v-if="!showNoData"></div>
        <div v-else class="showNoData">{{ $t('$noData') }}</div>
        <div class="b-flex b-justify-center">
          <NLegend :legend="legend" :legendToggleSelect="legendToggleSelect"> </NLegend>
        </div>
      </template>
    </ChartFrame>
  </div>
</template>
<script>
import ChartFrame from 'src/components/ChartFrame'
import NLegend from 'src/components/NLegend'
import { reactive, toRefs, onMounted } from 'vue'
import { useChart } from 'src/util/chart.js'
import { numFormat } from 'src/util/numFormat.js'

export default {
  name: 'bar',
  components: {
    ChartFrame,
    NLegend
  },
  props: {
    data: {},
    segmentType: { default: 'category' },
    showType: {
      default: 'sales'
    }
  },
  setup(props) {
    const state = reactive({
      showNoData: false,
      chartId: 'trend',
      legend: []
    })

    const { mergeOption, init, legendToggleSelect, resize, getOption } = useChart({
      type: 'bar',
      id: state.chartId + 'bar',
      unitType: props.showType
    })

    const option = {
      tooltip: {
        // trigger: 'axis',
        // confine: true,
        formatter: function (params) {
          console.log(params)
          const title = `<div>${params.name}</div>`
          const data = `<div style="display:flex">
                          <div style="color:${params.color}">${
            params.seriesName
          }</div> <div style="margin-left:30px">${numFormat(params.data)}</div>
                        </div>`
          const html =
            '<div style="font-size:10px; font-weight: 700; color:#000">' +
            title +
            data +
            '</div>'
          return html
        }
      },
      yAxis: { data: [] },
      series: []
    }

    function geneData() {
      const legend = []
      const seriesData = []
      const yAxisData = []

      const trend = props.data.total_data.condition_sum.trend

      legend.push({
        title: '総計販売指数',
        name: '総計販売指数',
        isActive: true
      })
      const trendArr = []
      trend.forEach((trendData) => {
        trendArr.push(trendData[props.showType])
        yAxisData.push(trendData.date)
      })
      seriesData.push({
        name: '総計販売指数',
        data: trendArr
      })

      return {
        legend,
        seriesData,
        yAxisData
      }
    }

    onMounted(() => {
      const { legend, seriesData, yAxisData } = geneData()
      option.series = seriesData
      option.yAxis.data = yAxisData
      state.legend = legend

      mergeOption(option)

      console.log(getOption())
      init()
    })
    return {
      ...toRefs(state),
      legendToggleSelect,
      resize,
      numFormat
    }
  }
}
</script>
<style scoped lang="scss">
.title {
  display: flex;
  align-items: center;
}
.total{
    text-align:center;
    font-weight: 600;
}
</style>
