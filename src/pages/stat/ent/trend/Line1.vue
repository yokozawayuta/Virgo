<template>
  <div>
    <ComparisonChartsCommonLayout :showComparisonChart="isComparisonActive">
      <template #comparison-chart>
        <!-- 過去期間のチャート -->
        <ChartFrame
          v-if="isComparisonActive"
          :chartId="compChartId"
          @resize="resizeComparisonChart"
          @download="emitComparisonDataDownload"
          :collapse="true"
          :isTitleSmall="isComparisonActive"
        >
          <template #title>
            <div class="title">
              <font-awesome-icon
                :icon="['fas', 'chart-line']"
                :class="{
                  'b-mr-5': isComparisonActive,
                  'b-mr-10': !isComparisonActive
                }"
              />
              {{ segmentTypeMap[segmentType] + $t('$trend_line1') }}
              <el-select
                v-model="selectedComparisonOption"
                placeholder=""
                class="comparison-option-select"
                @click.stop
              >
                <el-option
                  v-for="comparison in getComparisonOptions()"
                  :key="comparison.value"
                  :label="comparison.label"
                  :value="comparison.value"
                />
              </el-select>
              <el-button @click.stop="getComparisonChartData">
                {{ $t('$stat_comparison_apply') }}
              </el-button>
            </div>
          </template>
          <template #content>
            <div class="chart-title">
              <template
                v-if="
                  isComparisonActive &&
                  comparisonData.dates &&
                  comparisonData.dates.length > 0
                "
              >
                {{ $t('$stat_comparison_past_period') }}:{{
                  comparisonData.dates[0]
                }}〜{{ comparisonData.dates[comparisonData.dates.length - 1] }}
              </template>
            </div>

            <div
              :id="compChartId + 'line1'"
              class="chart-content"
              v-if="comparisonData.list && comparisonData.list.length > 0"
            ></div>
            <div v-else class="showNoData">{{ $t('$noData') }}</div>
          </template>
        </ChartFrame>
      </template>

      <template #main-chart>
        <!-- 指定期間のチャート -->
        <ChartFrame
          :chartId="chartId"
          @resize="resizeMainChart"
          @download="emitDownload"
          :collapse="true"
          :isTitleSmall="isComparisonActive"
        >
          <template #title>
            <div class="title">
              <font-awesome-icon
                :icon="['fas', 'chart-line']"
                :class="{
                  'b-mr-5': isComparisonActive,
                  'b-mr-10': !isComparisonActive
                }"
              />
              {{ segmentTypeMap[segmentType] + $t('$trend_line1') }}
            </div>
          </template>
          <template #content>
            <div class="chart-title">
              <template v-if="isComparisonActive">
                {{ $t('$stat_comparison_specified_period') }}:{{
                  data.dates[0]
                }}〜{{ data.dates[data.dates.length - 1] }}
              </template>
            </div>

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
import { reactive, toRefs, onMounted, watch } from 'vue'

import * as echarts from 'echarts'
import { cloneDeep } from 'lodash'

import { symbolList } from '../../component/lineSymbol.js'

import { $t } from '@/boot/i18n'
import ChartFrame from '@/components/ChartFrame'
import ComparisonChartsCommonLayout from '@/components/ComparisonChartsCommonLayout'
import { useChart, colorArr } from '@/util/chart.js'
import { formatHeaderLabel } from '@/util/date'
import { numFormat } from '@/util/numFormat.js'

export const ComparisonOption = {
  YOY: '1',
  RECENT: '2'
}
Object.freeze(ComparisonOption)

export default {
  name: 'Line1',
  components: {
    ChartFrame,
    ComparisonChartsCommonLayout
  },
  props: {
    data: {},
    segmentType: {},
    showType: {},
    isComparisonActive: {
      type: Boolean,
      default: false
    },
    fetchedComparisonOption: {
      type: String,
      default: ComparisonOption.YOY
    },
    comparisonData: {
      type: Object,
      default: () => ({})
    }
  },
  emits: ['emit'],
  setup(props, { emit }) {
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
      colorMap: {}, // カテゴリ名と色を紐づけるマップ
      symbolMap: {}, // カテゴリ名とシンボルを紐づけるマップ
      selectedComparisonOption: props.fetchedComparisonOption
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

    const mainChartInstance = useChart({
      type: 'line',
      id: state.chartId + 'line1',
      unitType: props.showType
    })
    const comparisonChartInstance = useChart({
      type: 'line',
      id: state.compChartId + 'line1',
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

    /**
     * カラーとシンボルマップを生成する
     *
     * @returns {{colorMap: {}, symbolMap: {}}}
     */
    function generateMaps() {
      const colorMap = {}
      const symbolMap = {}
      const allCategories = new Set()

      // 比較元データからカテゴリを収集
      if (props.data.list && props.data.list.length > 0) {
        props.data.list.forEach((item) => {
          allCategories.add(item.title)
        })
      }

      // 比較先データからカテゴリを収集
      if (props.comparisonData.list && props.comparisonData.list.length > 0) {
        props.comparisonData.list.forEach((item) => {
          allCategories.add(item.title)
        })
      }

      const colors = [...new Set(colorArr)]

      // カラーとシンボルを割り当てる
      Array.from(allCategories)
        .filter(Boolean)
        .forEach((category, index) => {
          colorMap[category] = colors[index % colors.length]

          symbolMap[category] = index % symbolList.length // symbolList のインデックスを保存する
        })

      return { colorMap, symbolMap }
    }

    function geneData(listData) {
      const legend = []
      const seriesData = []
      const xAxisData = []
      let xAxisHasGened = false
      const list = cloneDeep(listData)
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
            const formatted = formatHeaderLabel(trendData.date)
            return xAxisData.push(formatted)
          }
        })
        xAxisHasGened = true

        const seriesItem = {
          name: item.title,
          data: trendArr
        }

        // カラーマップにもとづいて色を設定する
        if (state.colorMap[item.title]) {
          seriesItem.itemStyle = {
            color: state.colorMap[item.title]
          }
        }

        // シンボルマップにもとづいてシンボルを設定する
        if (state.symbolMap[item.title] !== undefined) {
          // 保存されているインデックスを使用して symbolList から対応するシンボル設定を適用
          const symbolIndex = state.symbolMap[item.title]
          Object.assign(seriesItem, symbolList[symbolIndex])
        } else {
          // シンボルマップにない場合
          Object.assign(seriesItem, symbolList[index % symbolList.length])
        }

        seriesData.push(seriesItem)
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
    function emitComparisonDataDownload(type) {
      emit('download', type, state.selectedComparisonOption)
    }

    function getComparisonChartData() {
      emit('getData', state.selectedComparisonOption)
    }
    function getLegendHeight(chartInstance) {
      const { getMyChart } = chartInstance
      const mychart = getMyChart()
      const legendModel = mychart.getModel().getComponent('legend')
      const legendView = mychart.getViewOfComponentModel(legendModel)
      const { height } = legendView.group.getBoundingRect()
      return height + 40
    }

    /** ECharts getOption() の legend は配列の場合がある */
    function getLegendSelectedFromRuntime(mychart) {
      const opt = mychart.getOption()
      if (!opt || !opt.legend) return null
      const leg = Array.isArray(opt.legend) ? opt.legend[0] : opt.legend
      if (!leg?.selected || typeof leg.selected !== 'object') return null
      return { ...leg.selected }
    }

    /**
     * Y軸の最大値を同期
     */
    function syncYAxisMax() {
      if (!props.isComparisonActive) return

      const mainChart = mainChartInstance.getMyChart()
      const compChart = comparisonChartInstance.getMyChart()

      if (!mainChart || !compChart) return

      // EChartsの内部モデルからY軸の実際の範囲を取得
      const mainYAxisModel = mainChart.getModel().getComponent('yAxis', 0)
      const compYAxisModel = compChart.getModel().getComponent('yAxis', 0)

      // Y軸のスケールから実際の最大値を取得
      const mainExtent = mainYAxisModel.axis.scale.getExtent()
      const compExtent = compYAxisModel.axis.scale.getExtent()

      const mainYAxisMax = mainExtent[1]
      const compYAxisMax = compExtent[1]

      // 大きい方の値を両方に適用
      const maxYAxis = Math.max(mainYAxisMax, compYAxisMax)

      // 大きい方のチャートからintervalを取得
      let interval = null
      if (mainYAxisMax >= compYAxisMax) {
        if (typeof mainYAxisModel.axis.scale.getInterval === 'function') {
          interval = mainYAxisModel.axis.scale.getInterval()
        }
      } else {
        if (typeof compYAxisModel.axis.scale.getInterval === 'function') {
          interval = compYAxisModel.axis.scale.getInterval()
        }
      }

      // 全体 setOption は凡例の選択状態などを巻き戻すことがあるため yAxis だけ部分更新する
      mainChart.setOption({
        yAxis: [{ max: maxYAxis, ...(interval != null ? { interval } : {}) }]
      })
      // baseOptionにも反映させる（リサイズ時に維持するため）
      mainChartInstance.mergeOption({
        yAxis: {
          max: maxYAxis,
          interval
        }
      })

      compChart.setOption({
        yAxis: [{ max: maxYAxis, ...(interval != null ? { interval } : {}) }]
      })
      // baseOptionにも反映させる（リサイズ時に維持するため）
      comparisonChartInstance.mergeOption({
        yAxis: {
          max: maxYAxis,
          interval
        }
      })
    }

    /**
     * 指定期間と過去期間チャートを同期
     */
    function synchronizeCharts() {
      const mainChart = mainChartInstance.getMyChart()
      const compChart = comparisonChartInstance.getMyChart()

      if (!mainChart || !compChart) {
        return
      }

      mainChart.group = state.chartId
      compChart.group = state.chartId
      echarts.connect(state.chartId)

      // カスタムイベントハンドラを設定
      setHighlightEvents(mainChart, compChart)
      setHighlightEvents(compChart, mainChart)
    }

    /**
     * 折れ線にマウスオーバーした際のハイライト同期イベントを設定
     */
    function setHighlightEvents(sourceChart, targetChart) {
      sourceChart.getZr().on('mouseover', 'series', (event) => {
        // ターゲット要素があるか確認
        if (event.target) {
          if (
            event.target.type === 'rect' ||
            event.target.constructor.name === 'Rect'
          ) {
            return // legend はスキップ
          }

          // findComponents を使用して series 情報を取得
          const seriesInfo = sourceChart
            .getModel()
            .findComponents({ mainType: 'series' }, (series) => {
              return (
                series.__viewId ===
                event.target.__zr.storage._roots[event.target.id].parent
                  .__ecComponentInfo.id
              )
            })

          if (seriesInfo && seriesInfo.length > 0) {
            let el = event.target
            // __ecComponentInfo をもつ親ノードを見つけるまでさかのぼる
            while (!el.__ecComponentInfo) {
              el = el.parent
            }
            if (!el) {
              return
            }
            const ecInfo = el.__ecComponentInfo

            const seriesName = seriesInfo[ecInfo.index].name

            // 全ての series を一旦非強調表示にする
            const allSeriesNames = targetChart
              .getOption()
              .series.map((s) => s.name)
            allSeriesNames.forEach((name) => {
              if (name !== seriesName) {
                targetChart.dispatchAction({
                  type: 'downplay',
                  seriesName: name
                })
              }
            })

            // マウスオーバーした series を強調表示する
            targetChart.dispatchAction({
              type: 'highlight',
              seriesName
            })
          }
        }
      })

      // マウスアウト時に全ての series を通常表示に戻す
      sourceChart.getZr().on('mouseout', (event) => {
        if (!event.target) {
          return
        }

        // 全ての series を非強調表示にする
        const allSeriesNames = targetChart.getOption().series.map((s) => s.name)
        allSeriesNames.forEach((name) => {
          targetChart.dispatchAction({
            type: 'downplay',
            seriesName: name
          })
        })
      })
    }

    onMounted(() => {
      // カラーとシンボルマップを生成する
      const maps = generateMaps()
      state.colorMap = maps.colorMap
      state.symbolMap = maps.symbolMap

      drawChart()

      if (props.comparisonData.list?.length > 0) {
        drawChart(true)

        setTimeout(() => {
          synchronizeCharts()
          syncYAxisMax()
        }, 100)
      }
    })

    // fetchedComparisonOption プロップの変更を監視し、selectedComparisonOption を同期する
    watch(
      () => props.fetchedComparisonOption,
      (newValue) => {
        state.selectedComparisonOption = newValue
      }
    )

    // チェックボックスがチェックされたときに比較データを取得する
    watch(
      () => props.isComparisonActive,
      (updatedValue) => {
        if (updatedValue) {
          getComparisonChartData()
        }
      }
    )

    /**
     * 指定期間チャートの series 順序に合わせて, 過去期間チャートの series をソートする
     *
     * @param {Array} seriesData - ソート対象となる過去期間チャートの series データ
     * @param {Array} mainSeriesData - 基準となる指定期間チャートの series データ
     * @returns {Array} - ソート済みの series データ
     */
    function sortComparisonChartSeries(seriesData, mainSeriesData) {
      // メインチャートの series 名とインデックスのマップを作成
      const mainSeriesOrder = {}
      mainSeriesData.forEach((series, index) => {
        mainSeriesOrder[series.name] = index
      })

      // 比較チャートの series をメインチャートの順序に合わせてソート
      return seriesData.sort((a, b) => {
        // メインチャートに存在する series を優先する
        const aIndex =
          mainSeriesOrder[a.name] !== undefined
            ? mainSeriesOrder[a.name]
            : Number.MAX_SAFE_INTEGER
        const bIndex =
          mainSeriesOrder[b.name] !== undefined
            ? mainSeriesOrder[b.name]
            : Number.MAX_SAFE_INTEGER

        // メインチャートの順序に基づいてソート
        return aIndex - bIndex
      })
    }

    function drawChart(isCompDrawing = false) {
      let chartInstance
      let listData
      let chartId
      if (isCompDrawing) {
        chartInstance = comparisonChartInstance
        listData = props.comparisonData.list
        chartId = state.compChartId
      } else {
        chartInstance = mainChartInstance
        listData = props.data.list
        chartId = state.chartId
      }

      // チャート要素が存在することを確認する
      const element = document.getElementById(chartId + 'line1')
      if (!element) {
        return // 要素が存在しない場合は処理を中止する
      }

      const { mergeOption, getOption, setOption, init, getMyChart } =
        chartInstance

      const { legend, seriesData, xAxisData } = geneData(listData)

      if (isCompDrawing && mainChartInstance.getMyChart()) {
        // 指定期間チャートの series を取得
        const mainChart = mainChartInstance.getMyChart()
        const mainSeriesData = mainChart.getOption().series

        // 過去期間チャートの series 順序をソートする
        option.series = sortComparisonChartSeries(seriesData, mainSeriesData)
        option.legend = {
          ...option.legend,
          data: legend.map((item) => item.title || item.name)
        }
      } else {
        option.series = seriesData
        state.legend = legend
      }

      option.xAxis.data = xAxisData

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
      // Y軸の最大値と間隔をリセットして、自動スケーリングを有効にする
      if (mergedOption.yAxis) {
        delete mergedOption.yAxis.max
        delete mergedOption.yAxis.interval
      }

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
      mychart.off('legendselectchanged')
      mychart.on('legendselectchanged', (params) => {
        if (params?.selected && typeof params.selected === 'object') {
          chartInstance.mergeOption({ legend: { selected: { ...params.selected } } })
        }
      })
      mychart.off('finished')
      const chartDomId = chartId + 'line1'
      mychart.on('finished', () => {
        resizeLegendPosition(chartInstance, chartDomId)
      })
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

    /**
     * Line2.vue と同様：描画完了後に凡例用の grid.bottom とチャート領域の高さを確保する。
     * ブラウザのリサイズは ChartFrame の @resize → myChart.resize() のみ（Line2 と同じ）。
     * init() 前に実行中の legend.selected をマージし、凡例のオン／オフを維持する。
     */
    const LINE1_CHART_BASE_HEIGHT_PX = 500

    function resizeLegendPosition(chartInstance, chartDomId) {
      const { getOption, setOption, init, getMyChart } = chartInstance
      const mychart = getMyChart()
      if (!mychart || mychart.isDisposed()) {
        return
      }
      let height
      try {
        height = getLegendHeight(chartInstance)
      } catch {
        return
      }
      const mergedOption = getOption()
      mergedOption.grid.bottom = height
      const selected = getLegendSelectedFromRuntime(mychart)
      if (selected) {
        mergedOption.legend = {
          ...mergedOption.legend,
          selected: { ...selected }
        }
      }
      const div = document.getElementById(chartDomId)
      if (div) {
        div.style.height = `${LINE1_CHART_BASE_HEIGHT_PX + height}px`
      }
      setOption(mergedOption)
      init()
    }
    return {
      ...toRefs(state),

      resizeMainChart: mainChartInstance.resize,
      resizeComparisonChart: comparisonChartInstance.resize,
      emitDownload,
      emitComparisonDataDownload,
      getComparisonChartData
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

.chart-title {
  font-size: 16px;
  font-weight: 600;
  padding-top: 12px;
  text-align: center;
}

.chart-content {
  height: 500px;
}

.comparison-option-select {
  margin-left: 8px;
  margin-right: 3px;
}

.showNoData {
  align-items: center;
  display: flex;
  height: 500px;
  justify-content: center;
}
</style>
