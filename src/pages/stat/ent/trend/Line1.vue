<template>
  <div>
    <ComparisonChartsCommonLayout :showComparisonChart="isComparisonActive">
      <template #comparison-chart>
        <!-- 比較対象のチャート -->
        <ChartFrame
          v-if="isComparisonActive"
          :chartId="compChartId"
          @resize="resize"
          @download="emitDownload"
          :collapse="true"
        >
          <template #title>
            <div class="title">
              <font-awesome-icon
                :icon="['fas', 'chart-line']"
                class="b-mr-10"
              />
              <el-select
                v-model="selectedComparisonOption"
                placeholder=""
                class="b-mr-10"
                @click.stop
              >
                <el-option
                  v-for="comparison in getComparisonOptions()"
                  :key="comparison.value"
                  :label="comparison.label"
                  :value="comparison.value"
                />
              </el-select>
              <NButton colorType="white" class="btn">
                {{ $t('$stat_comparison_apply') }}
              </NButton>
            </div>
          </template>
          <template #content>
            <div
              :id="compChartId + 'line1'"
              class="chart-content"
              v-if="!showNoData"
            ></div>
            <div v-else class="showNoData">{{ $t('$noData') }}</div>
          </template>
        </ChartFrame>
      </template>

      <template #main-chart>
        <!-- 比較元（オリジナル）のチャート -->
        <ChartFrame
          :chartId="chartId"
          @resize="resize"
          @download="emitDownload"
          :collapse="true"
        >
          <template #title>
            <div class="title">
              <font-awesome-icon
                :icon="['fas', 'chart-line']"
                class="b-mr-10"
              />
              {{ segmentTypeMap[segmentType] + $t('$trend_line1') }}
            </div>
          </template>
          <template #content>
            <div
              :id="chartId + 'line1'"
              class="chart-content"
              v-if="!showNoData"
            ></div>
            <div v-else class="showNoData">{{ $t('$noData') }}</div>
          </template>
        </ChartFrame>
      </template>
    </ComparisonChartsCommonLayout>
  </div>
</template>
<script>
import { reactive, toRefs, onMounted, watch, nextTick } from 'vue'

import { cloneDeep } from 'lodash'

import { symbolList } from '../../component/lineSymbol.js'

import { $t } from '@/boot/i18n'
import ChartFrame from '@/components/ChartFrame'
import ComparisonChartsCommonLayout from '@/components/ComparisonChartsCommonLayout'
import NButton from '@/components/NButton'
import { useChart } from '@/util/chart.js'
import { numFormat } from '@/util/numFormat.js'

export default {
  name: 'Line1',
  components: {
    ChartFrame,
    NButton,
    ComparisonChartsCommonLayout
  },
  props: {
    data: {},
    segmentType: {},
    showType: {},
    isComparisonActive: {
      type: Boolean,
      default: false
    }
  },
  emits: ['emit'],
  setup(props, { emit }) {
    const ComparisonOption = {
      YOY: '1',
      RECENT: '2'
    }
    Object.freeze(ComparisonOption)

    const state = reactive({
      showNoData: false,
      chartId: 'trend',
      compChartId: 'trend_comp',
      legend: [],
      segmentTypeMap: {
        category: $t('$trend_tablep4'),
        maker: $t('$trend_tablep5'),
        gender: $t('$trend_tablep6'),
        price_segment: $t('$trend_tablep7'),
        brand: $t('$trend_tablep8')
      },
      getComparisonOptions,
      selectedComparisonOption: ComparisonOption.YOY,
      chartInitHeight: '300px'
    })

    function getComparisonOptions() {
      return [
        {
          label: $t('$stat_comparison_option_yoy'),
          value: ComparisonOption.YOY
        },
        {
          label: $t('$stat_comparison_option_recent'),
          value: ComparisonOption.RECENT
        }
      ]
    }

    const {
      mergeOption,
      init,

      resize,
      getOption,
      setOption,
      getMyChart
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
          const title = `<div class="toolTip-title">${params.name}</div>`
          const data = `
                        <table>
                          <tbody>
                           <tr>
                            <td style="color:${params.color}">${
            params.seriesName
          }:</td>
                            <td>${getTooltipText(params.data)}</td>
                            </tr>
                            </tbody>
                        </table>`
          const html =
            '<div class="toolTip-table-div">' + title + data + '</div>'
          return html
        }
      },
      xAxis: { data: [] },
      series: []
    }

    // 比較先のチャートが表示・非表示されたとき、チャートをリサイズする
    watch(
      () => props.isComparisonActive,
      (_) => {
        nextTick(() => {
          // DOM の更新が完了するのを確実に待つために setTimeoutを使用
          setTimeout(() => {
            resizeComparisonChart()
          }, 0)
        })
      }
    )

    function geneData() {
      const legend = []
      const seriesData = []
      const xAxisData = []
      let xAxisHasGened = false
      const list = cloneDeep(props.data.list)
      if (props.segmentType === 'maker') {
        if (props.data.total_data) {
          list.push(props.data.total_data.other_sum)
        }
      }
      const nameMap = {}
      list.forEach((item, index) => {
        if (nameMap[item.title]) {
          nameMap[item.title]++
          item.title = item.title + nameMap[item.title]
        } else {
          nameMap[item.title] = 1
        }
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
          data: trendArr,
          ...symbolList[index % 5]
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
    function getLegendHeight() {
      const mychart = getMyChart()
      const legendModel = mychart.getModel().getComponent('legend')
      const legendView = mychart.getViewOfComponentModel(legendModel)
      const { height } = legendView.group.getBoundingRect()
      return height + 40
    }
    function resizeLegendPosition() {
      const mergedOption = getOption()
      const height = getLegendHeight()
      mergedOption.grid.bottom = height
      mergedOption.grid.left = 80
      const div = document.getElementById(state.chartId + 'line1')
      div.style.height = div.style.height.replace('px', '') * 1 + height + 'px'
      setOption(mergedOption)
      init()
    }
    onMounted(() => {
      const { legend, seriesData, xAxisData } = geneData()
      option.series = seriesData
      option.xAxis.data = xAxisData
      state.legend = legend

      mergeOption(option)

      const mergedOption = getOption()

      mergedOption.legend.selected = {}
      mergedOption.legend.show = true
      mergedOption.legend.bottom = 20
      mergedOption.legend.itemHeight = 8
      mergedOption.legend.itemWidth = 14
      state.legend.forEach((item) => {
        mergedOption.legend.selected[item.title] = item.isActive
      })
      mergedOption.animation = false
      mergedOption.yAxis = {
        ...mergedOption.yAxis,
        name:
          props.showType === 'sales'
            ? $t('$sales')
            : props.showType === 's_item_count'
            ? $t('$sku')
            : $t('$trend_index11'),
        nameRotate: 90,
        nameLocation: 'middle',
        boundaryGap: false
      }
      setOption(mergedOption)
      init()
      const mychart = getMyChart()
      mychart.on('finished', () => {
        resizeLegendPosition()
      })
    })

    function getTooltipText(value) {
      if (props.showType === 'sales') {
        return numFormat(value / 1000) + $t('$trend_bar4')
      } else if (props.showType === 's_item_count') {
        return numFormat(value) + $t('$sku_unit')
      } else {
        return numFormat(value) + $t('$trend_bar5')
      }
    }

    function resizeComparisonChart() {
      const mergedOption = getOption()
      const height = getLegendHeight()
      mergedOption.grid.bottom = height
      setOption(mergedOption)
      init()
    }
    return {
      ...toRefs(state),

      resize,
      emitDownload,
      resizeComparisonChart
    }
  }
}
</script>
<style scoped lang="scss">
.title {
  align-items: center;
  display: flex;

  .tooltip {
    height: 45px;
    vertical-align: middle;

    :deep(.q-icon) {
      color: white !important;
    }
  }
}

.chart-content {
  height: 500px;
}
</style>
