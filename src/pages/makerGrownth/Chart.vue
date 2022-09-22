<template>
  <ChartFrame :chartId="chartId" @resize="resize" @download="emitDownload">
    <template #title>
      <q-icon name="fas fa-chart-line"></q-icon>
      {{ $t('$grownthLoss') }}
    </template>
    <template #content>
      <div :id="chartId" style="height: 400px" v-if="!showNoData"></div>
      <div v-else class="showNoData">{{ $t('$noData') }}</div>
    </template>
  </ChartFrame>
</template>

<script>
import { defineComponent, reactive, toRefs, onMounted, nextTick, watch } from 'vue'
import ChartFrame from 'src/components/ChartFrame'
import * as echarts from 'echarts'
import { $t } from 'boot/i18n.js'
export default defineComponent({
  name: 'Chart',
  components: {
    ChartFrame
  },
  props: {
    result: {
      default() {
        return [
          {
            cid: 1,
            cname: 'aaa',
            diffSales: 10111
          },
          {
            cid: 2,
            cname: 'aaa1',
            diffSales: 9111
          },
          {
            cid: 3,
            cname: 'aaa2',
            diffSales: 711
          },
          {
            cid: 4,
            cname: 'aaa3',
            diffSales: 5
          },
          {
            cid: 5,
            cname: 'aaa4',
            diffSales: 2
          },
          {
            cid: 6,
            cname: 'aaa5',
            diffSales: 1
          }
        ]
      }
    }
  },
  emit: ['download'],
  setup(props, { emit }) {
    function geneData() {
      state.xAxis = []
      state.seriesData = []
      state.seriesTransparentData = []

      if (props.result.length === 0) {
        state.showNoData = true
        return
      }

      let bottomNum = 0
      props.result.forEach((item) => {
        state.seriesTransparentData.push(bottomNum)
        const obj = {
          ...item,
          value: item.diffSales
        }
        state.seriesData.push(obj)
        state.xAxis.push(item.cname)
        bottomNum = item.diffSales + bottomNum
      })
    }

    const state = reactive({
      chartId: 'grownthLoss',
      myChart: null,
      xAxis: [],
      seriesData: [],
      seriesTransparentData: [],
      showNoData: false
    })

    function drawChart() {
      geneData()
      if (state.showNoData) {
        return
      }
      const chartDom = document.getElementById(state.chartId)
      echarts.dispose(chartDom)
      const chartInstance = echarts.init(chartDom, null, { renderer: 'svg' })
      // const xTooltip = ref('')
      const option = {
        tooltip: {
          trigger: 'axis',
          axisPointer: {
            type: 'shadow'
          },
          textStyle: {
            color: 'black'
          },
          formatter: function (params) {
            const tar = params[1]
            return tar.name + '<br/>' + tar.seriesName + ' : ' + tar.value
          }
        },
        grid: {
          left: '3%',
          right: '4%',
          bottom: '3%',
          containLabel: true
        },
        xAxis: {
          type: 'category',
          splitLine: { show: false },
          data: state.xAxis
        },
        yAxis: {
          type: 'value',
          axisLabel: {
            formatter: function (value, index) {
              return value + $t('$kunit')
            }
          }
        },
        series: [
          {
            name: 'Placeholder',
            type: 'bar',
            stack: 'Total',
            itemStyle: {
              borderColor: 'transparent',
              color: 'transparent'
            },
            emphasis: {
              itemStyle: {
                borderColor: 'transparent',
                color: 'transparent'
              }
            },
            data: state.seriesTransparentData
          },
          {
            name: $t('$expectedSales'),
            type: 'bar',
            stack: 'Total',
            data: state.seriesData,
            color: '#1054ab'
          }
        ]
      }

      option && chartInstance.setOption(option)
      return chartInstance
    }

    function resize() {
      nextTick(() => {
        state.myChart?.resize()
      })
    }
    onMounted(() => {
      state.myChart = drawChart()
    })

    watch(
      () => props.result,
      () => {
        drawChart()
      }
    )

    function emitDownload(type) {
      emit('download', type)
    }

    return {
      ...toRefs(state),
      resize,
      emitDownload
    }
  }
})
</script>
<style lang="scss" scoped>
.showNoData {
  text-align: center;
  padding: 10px;
}
</style>
