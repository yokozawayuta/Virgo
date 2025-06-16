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
          <font-awesome-icon :icon="['fas', 'chart-bar']" class="b-mr-10" />
          {{ $t('$trend_bar1') }}
        </div>
      </template>
      <template #content>
        <div class="total" v-if="showType !== 's_item_count'">
          {{ getSummaryText(data.summary.condition_total) }}
        </div>

        <div
          :id="chartId + 'bar'"
          :style="{ height: height + 'px', minHeight: '400px' }"
          v-if="!showNoData"
        ></div>
        <div v-else class="showNoData">{{ $t('$noData') }}</div>
        <div class="b-flex b-justify-center">
          <NLegend
            :legend="legend"
            :legendToggleSelect="legendToggleSelect"
          ></NLegend>
        </div>
      </template>
    </ChartFrame>
  </div>
</template>
<script>
import { reactive, toRefs, onMounted } from 'vue'

import { $t } from '@/boot/i18n'
import ChartFrame from '@/components/ChartFrame'
import NLegend from '@/components/NLegend'
import { useChart } from '@/util/chart.js'
import { formatHeaderLabel } from '@/util/date'
import { numFormat } from '@/util/numFormat.js'

export default {
  name: 'Bar1',
  components: {
    ChartFrame,
    NLegend
  },
  props: {
    data: {},
    segmentType: {},
    showType: {}
  },
  emits: ['download'],
  setup(props, { emit }) {
    const state = reactive({
      showNoData: false,
      chartId: 'trend',
      legend: [],
      height: 400
    })

    const { mergeOption, init, legendToggleSelect, resize } = useChart({
      type: 'bar',
      id: state.chartId + 'bar',
      unitType: props.showType
    })

    const option = {
      tooltip: {
        // trigger: 'axis',
        // confine: true,
        formatter: function (params) {
          const data = `
                         <table>
                          <tbody>
                           <tr>
                            <td >${params.name}:</td>
                            <td>${getTooltipText(params.data)}</td>
                            </tr>
                            </tbody>
                        </table>`
          const html = '<div class="toolTip-table-div">' + data + '</div>'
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
      const trend = props.data.total_data?.condition_sum?.trend || []
      const label =
        props.showType === 'sales'
          ? $t('$trend_bar6')
          : props.showType === 's_item_count'
          ? $t('$total_sku')
          : $t('$trend_bar7')
      legend.push({
        title: label,
        name: label,
        isActive: true
      })
      const trendArr = []
      trend.forEach((trendData) => {
        trendArr.push(trendData[props.showType])
        const formatted = formatHeaderLabel(trendData.date)
        yAxisData.push(formatted)
      })
      seriesData.push({
        name: label,
        data: trendArr
      })

      state.height = trend.length * 25
      return {
        legend,
        seriesData,
        yAxisData
      }
    }
    function emitDownload(type) {
      emit('download', type)
    }
    onMounted(() => {
      const { legend, seriesData, yAxisData } = geneData()
      option.series = seriesData
      option.yAxis.data = yAxisData
      state.legend = legend

      mergeOption(option)
      init()
    })

    function getSummaryText(value) {
      if (props.showType === 'num') {
        return $t('$trend_bar2', {
          value: numFormat(value)
        })
      } else if (props.showType === 's_item_count') {
        return $t('$sku_total', {
          value: numFormat(value) + $t('$sku_unit')
        })
      } else {
        return $t('$trend_bar3', {
          value: numFormat(value / 1000)
        })
      }
    }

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
      legendToggleSelect,
      resize,
      numFormat,
      emitDownload,
      getSummaryText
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
