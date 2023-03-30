<template>
  <div>
    <ChartFrame :chartId="chartId" @resize="resize" @download="emitDownload">
      <template #title>
        <div class="title">
          <q-icon name="fas fa-chart-line"></q-icon>
          ジャンル別流通額推移
          <div>
            <Tooltip
              class="tooltip"
              msg="2021年2月以降の「年齢」別セグメント条件に関しては反映されておりません。過去の情報をご参考下さい。"
            ></Tooltip>
          </div>
        </div>
      </template>
      <template #content>
        <div :id="chartId + 'line1'" style="height: 400px" v-if="!showNoData"></div>
        <div v-else class="showNoData">{{ $t('$noData') }}</div>
        <div class="b-flex b-justify-center ">
          <NLegend
            :legend="legend"
            :legendToggleSelect="legendToggleSelect"
          >
          </NLegend>
         </div>
      </template>
    </ChartFrame>
  </div>
</template>
<script>
import ChartFrame from 'src/components/ChartFrame'
import Tooltip from 'src/components/Tooltip'
import NLegend from 'src/components/NLegend'
import { reactive, toRefs, onMounted } from 'vue'
import { useChart } from 'src/util/chart.js'
import { numFormat } from 'src/util/numFormat.js'

export default {
  name: 'Line1',
  components: {
    ChartFrame,
    Tooltip,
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

    const { mergeOption, init, legendToggleSelect, resize } = useChart({
      type: 'line',
      id: state.chartId + 'line1',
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
                          <div style="color:${params.color}">${params.seriesName}</div> <div style="margin-left:30px">${numFormat(params.data)}</div>
                        </div>`
          const html = '<div style="font-size:10px; font-weight: 700; color:#000">' + title + data + '</div>'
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
      list.forEach((item, index) => {
        legend.push({
          title: item.title,
          isActive: index < 10,
          name: item.title
        })

        const trend = item.trend
        const trendArr = []
        trend.forEach(trendData => {
          trendArr.push(trendData[props.showType])
          if (!xAxisHasGened) {
            xAxisData.push(trendData.date)
          }
        })
        xAxisHasGened = true
        seriesData.push({
          name: item.title,
          data: trendArr
        })
      })

      return {
        legend,
        seriesData,
        xAxisData
      }
    }

    onMounted(() => {
      const { legend, seriesData, xAxisData } = geneData()
      option.series = seriesData
      option.xAxis.data = xAxisData
      state.legend = legend

      mergeOption(option)
      init()
    })
    return {
      ...toRefs(state),
      legendToggleSelect,
      resize
    }
  }
}
</script>
<style scoped lang="scss">
.title {
  display: flex;
  align-items: center;

  .tooltip {
    height: 45px;
    vertical-align: middle;
    :deep(.q-icon) {
      color: white !important;
    }
  }
}
</style>
