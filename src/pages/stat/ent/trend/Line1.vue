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
          <q-icon name="fas fa-chart-line"></q-icon>
          {{ $t('$trend_line1') }}
          <div>
            <Tooltip class="tooltip" :msg="$t('$trend_line2')"></Tooltip>
          </div>
        </div>
      </template>
      <template #content>
        <div
          :id="chartId + 'line1'"
          style="height: 300px"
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
import { reactive, toRefs, onMounted, nextTick } from 'vue'

import { cloneDeep } from 'lodash'

import { $t } from 'src/boot/i18n'
import { useChart } from 'src/util/chart.js'
import { numFormat } from 'src/util/numFormat.js'

import ChartFrame from 'src/components/ChartFrame'
import NLegend from 'src/components/NLegend'
import Tooltip from 'src/components/Tooltip'

export default {
  name: 'Line1',
  components: {
    ChartFrame,
    Tooltip,
    NLegend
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

    const {
      mergeOption,
      init,
      legendToggleSelect,
      resize,
      getOption,
      setOption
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
          const title = `<div>${params.name}</div>`
          const data = `<div style="display:flex">
                          <div style="color:${params.color}">${
            params.seriesName
          }</div> <div style="margin-left:30px">${
            props.showType === 'sales'
              ? numFormat(params.data / 1000) + $t('$trend_bar4')
              : numFormat(params.data) + $t('$trend_bar5')
          }</div>
                        </div>`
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
      const list = cloneDeep(props.data.list)
      if (props.segmentType === 'maker') {
        list.push(props.data.total_data.other_sum)
      }
      list.forEach((item, index) => {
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
    function emitDownload(type) {
      emit('download', type)
    }
    onMounted(() => {
      console.log(1231)
      nextTick(() => {
        const { legend, seriesData, xAxisData } = geneData()
        option.series = seriesData
        option.xAxis.data = xAxisData
        state.legend = legend

        mergeOption(option)

        const mergedOption = getOption()

        mergedOption.legend.selected = {}
        state.legend.forEach((item) => {
          mergedOption.legend.selected[item.title] = item.isActive
        })

        setOption(mergedOption)
        init()
      })
    })
    return {
      ...toRefs(state),
      legendToggleSelect,
      resize,
      emitDownload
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
