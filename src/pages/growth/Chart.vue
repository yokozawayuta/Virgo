<template>
  <ChartFrame
    :chartId="chartId"
    @resize="resize"
    @download="emitDownload"
    :collapse="true"
  >
    <template #title>
      <font-awesome-icon :icon="['fas', 'chart-bar']" class="b-mr-10" />
      {{ $t('$growthLoss') }}
    </template>
    <template #content>
      <div :id="chartId" style="height: 400px" v-if="!showNoData"></div>
      <div v-else class="showNoData">{{ $t('$noData') }}</div>
    </template>
  </ChartFrame>
</template>

<script>
import {
  defineComponent,
  reactive,
  toRefs,
  onMounted,
  nextTick,
  watch
} from 'vue'

import { $t } from 'boot/i18n.js'
import * as echarts from 'echarts'

import { getRotate } from 'src/util/chartsRotate.js'
import { numFormat, formatSalesUnit } from 'src/util/numFormat.js'

import ChartFrame from 'src/components/ChartFrame'
export default defineComponent({
  name: 'Chart',
  components: {
    ChartFrame
  },
  props: {
    result: {
      default() {
        return []
      }
    },
    categoryColumns: {}
  },
  emits: ['download', 'chartSearch'],
  setup(props, { emit }) {
    function geneData() {
      state.xAxis = []
      state.seriesData = []
      state.seriesTransparentData = []

      if (props.result.length === 0) {
        state.showNoData = true
        return
      } else {
        state.showNoData = false
      }
      let bottomNum = 0
      props.result.forEach((item) => {
        state.seriesTransparentData.push(bottomNum)
        const obj = {
          ...item,
          value: item.chance_loss
        }
        state.seriesData.push(obj)
        state.xAxis.push(item.name)
        bottomNum = item.chance_loss + bottomNum
      })
    }

    const state = reactive({
      chartId: 'growthLoss',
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

      nextTick(() => {
        const chartDom = document.getElementById(state.chartId)
        // if (chartDom) {
        //   echarts.dispose(chartDom)
        // }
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
            backgroundColor: 'rgba(255,255,255,0.8)',
            borderColor: 'rgba(255,255,255,0.8)',
            formatter: function (params) {
              const tar = params[1]
              return `
                <div class="toolTip-table-div">
                  <div class="toolTip-title">${tar.name}</div>
                  <table>
                    <tbody>
                      <tr>
                        <td>
                        ${tar.seriesName}:
                        </td>
                        <td>
                        ${
                          numFormat(tar.value / 1000) +
                          $t('$dashboard_shopCategory_21')
                        }
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              `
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
            data: state.xAxis,
            axisLabel: {
              interval: 0,
              rotate: getRotate(state.xAxis, chartInstance),
              formatter: function (value) {
                if (value.length > 11) {
                  return value.slice(0, 11) + '...'
                } else {
                  return value
                }
              }
            }
          },
          yAxis: {
            type: 'value',
            axisLabel: {
              formatter: function (value, index) {
                if (value < 5 && value > 0) {
                  return ''
                }
                let data = formatSalesUnit(value, 2, true)
                data = data.replace('.00', '')
                return data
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
          ],
          textStyle: { fontFamily: 'Noto Sans' }
        }

        option && chartInstance.setOption(option)
        state.myChart = chartInstance

        chartInstance.getZr().on('click', (params) => {
          const pointInPixel = [params.offsetX, params.offsetY]
          if (chartInstance.containPixel('grid', pointInPixel)) {
            const xIndex = chartInstance.convertFromPixel({ seriesIndex: 0 }, [
              params.offsetX,
              params.offsetY
            ])[0]

            emit('chartSearch', getCids(props.result[xIndex]))
          }
        })

        return chartInstance
      })
    }

    function getCids(row) {
      const cids = []
      for (let i = 0; i < props.categoryColumns.length; i++) {
        if (row['lv' + props.categoryColumns[i].level + 'cid']) {
          cids.push(row['lv' + props.categoryColumns[i].level + 'cid'])
        }
      }
      return cids
    }

    function resize() {
      nextTick(() => {
        drawChart()
      })
    }
    onMounted(() => {
      drawChart()
    })

    watch(
      () => props.result,
      () => {
        drawChart()
      },
      {
        deep: true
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
  padding: 10px;
  text-align: center;
}
</style>
