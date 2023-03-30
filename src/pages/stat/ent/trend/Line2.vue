<template>
  <div>
    <ChartFrame :chartId="chartId" @resize="resize" @download="emitDownload">
      <template #title>
        <div class="title">
          <q-icon name="fas fa-chart-line"></q-icon>
          前年比成長率推移
          <div>
            <Tooltip
              class="tooltip"
              msg="2021年2月以降の「年齢」別セグメント条件に関しては反映されておりません。過去の情報をご参考下さい。"
            ></Tooltip>
          </div>
        </div>
      </template>
      <template #content>
        <div :id="chartId + 'line2'" style="height: 400px" v-if="!showNoData"></div>
        <div v-else class="showNoData">{{ $t('$noData') }}</div>
        <div class="b-flex b-justify-center">
          <NLegend :legend="legend" :legendToggleSelect="legendToggleSelect"> </NLegend>
        </div>
        <p>※このグラフは過去1年分のデータを比較に使用します。過去データを追加すると、長期間の比較が可能です。</p>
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
  name: 'Line2',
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

    const {
      mergeOption,
      init,
      legendToggleSelect,
      resize,
      getOption,
      setOption
    } = useChart({
      type: 'line',
      id: state.chartId + 'line2',
      unitType: props.showType
    })

    const option = {
      tooltip: {
        // trigger: 'axis',
        // confine: true,
        formatter: function (params) {
          console.log(params)
          const title = `<div>${params.name}</div>`
          let data = `<table>
                        <tr>
                          <td style="color:${params.color}">${params.seriesName}</td>
                          <td style="margin-left:30px">前年成長率:${numFormat(
                            params.data.value,
                            2
                          )}%</td>
                        </tr>
                       `
          if (Object.prototype.hasOwnProperty.call(params.data, 'avg')) {
            data =
              data +
              `<tr>
                    <td>全体の平均</td>
                    <td style="margin-left:30px">前年成長率:${numFormat(
                      params.data.avg,
                      2
                    )}%</td>
                </tr>
            `
          }
          if (Object.prototype.hasOwnProperty.call(params.data, 'diff')) {
            data =
              data +
              ` <tr>
                  <td>平均上の差分</td>
                   <td style="margin-left:30px">前年成長率:${numFormat(
                     params.data.diff,
                     2
                   )}%</td>
              </tr>
          `
          }
          data = data + ' </table>'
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
      const avg = props.data.total_data.avg
      list.forEach((item, index) => {
        legend.push({
          title: item.title,
          isActive: index < 10,
          name: item.title
        })

        const trend = item.trend

        const trendArr = []
        trend.forEach((trendData, date) => {
          const avgTrend = avg.trend
          trendArr.push({
            value: trendData[props.showType + '_yoy'] * 100,
            avg: avgTrend[date][props.showType + '_yoy'] * 100,
            diff:
              trendData[props.showType + '_yoy'] * 100 -
              avgTrend[date][props.showType + '_yoy'] * 100
          })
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

      legend.push({
        title: '全体の平均',
        name: '全体の平均',
        isActive: true,
        color: '#000'
      })

      const trendArr = []
      avg.trend.forEach((trendData) => {
        trendArr.push({
          value: trendData[props.showType + '_yoy'] * 100
        })
      })
      seriesData.push({
        name: '全体の平均',
        data: trendArr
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

      const mergedOption = getOption()

      mergedOption.series[option.series.length - 1].itemStyle = {
        normal: { color: '#000', lineStyle: { type: 'dotted' } }
      }

      setOption(mergedOption)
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
p{
    font-size:12px;
    font-weight: 500;
    margin-left:10px;
}
</style>
