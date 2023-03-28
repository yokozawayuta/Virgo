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
        <NLegend
          :legend="legend"
          :legendToggleSelect="legendToggleSelect"
        >
        </NLegend>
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

export default {
  name: 'Line1',
  components: {
    ChartFrame,
    Tooltip,
    NLegend
  },
  setup(props) {
    const state = reactive({
      showNoData: false,
      chartId: 'trend'
    })

    const { mergeOption, init, legendToggleSelect, resize } = useChart({
      type: 'line',
      id: state.chartId + 'line1'
    })

    const option = {
      tooltip: {
        trigger: 'axis',
        // confine: true,
        formatter: function (params) {
          const html = ''
          return html
        }
      },
      xAxis: { data: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] },
      series: [
        {
          data: [150, 230, 224, 218, 135, 147, 260],
          name: '行业11111111111111'
        },
        {
          data: [1150, 1230, 224, 218, 135, 147, 260],
          name: '行业大类2'
        },
        {
          data: [2150, 2230, 224, 218, 135, 147, 260],
          name: '行业大类3'
        },
        {
          data: [3150, 2230, 224, 218, 135, 147, 260],
          name: '行业大类4'
        }
      ]

    }
    mergeOption(option)

    const legend = [
      { title: '行业11111111111111', isActive: true, name: '行业11111111111111' },
      { title: '行业大类2', isActive: true, name: '行业大类2' },
      { title: '行业大类3', isActive: false, name: '行业大类3' },
      { title: '行业大类4', isActive: true, name: '行业大类4' }
    ]
    onMounted(init)
    return {
      ...toRefs(state),
      legendToggleSelect,
      resize,
      legend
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
