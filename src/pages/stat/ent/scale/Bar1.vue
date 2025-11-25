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
          {{ segmentTypeMap[segmentType] + $t('$scale_bar1') }}
          <el-select
            v-if="isComparisonActive"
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
          <el-button
            v-if="isComparisonActive"
            @click.stop="getComparisonChartData"
          >
            {{ $t('$stat_comparison_apply') }}
          </el-button>
        </div>
      </template>
      <template #content>
        <div class="total">
          {{ getSummaryText(data.summary.condition_total) }}

          <div v-if="isComparisonActive" class="period-info q-mt-sm">
            <span
              v-if="data.dates && data.dates.length > 0"
              :style="{ color: colorArr[0] }"
            >
              ※{{ $t('$stat_comparison_specified_period') }}:{{
                data.dates[0]
              }}〜{{ data.dates[data.dates.length - 1] }}
            </span>
            <span
              v-if="comparisonData.dates && comparisonData.dates.length > 0"
              class="q-ml-md"
              :style="{ color: colorArr[1] }"
            >
              ※{{ $t('$stat_comparison_past_period') }}:{{
                comparisonData.dates[0]
              }}〜{{ comparisonData.dates[comparisonData.dates.length - 1] }}
            </span>
          </div>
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
      <template
        #btns
        v-if="$store.getters['example/getAllAuth']('Download') && showDlall"
      >
        <NButton
          colorType="white"
          class="btn"
          @click.stop="emitDownload('xls_all')"
          v-if="getAllAuth('Download')"
        >
          <q-icon class="fas fa-download q-mr-xs"></q-icon>
          XLS ALL
        </NButton>

        <NButton
          colorType="white"
          class="btn"
          @click.stop="emitDownload('xls')"
        >
          <q-icon class="fas fa-download q-mr-xs"></q-icon>
          XLS DL
        </NButton>

        <NButton
          colorType="white"
          class="btn"
          @click.stop="emitDownload('csv')"
        >
          <q-icon class="fas fa-download q-mr-xs"></q-icon>
          CSV DL
        </NButton>
      </template>
      <template #dl-info v-if="isComparisonActive">
        <span class="toolTip">
          <q-icon name="fas fa-info-circle" class="info-icon"></q-icon>
          <q-tooltip class="bg-pink text-black" max-width="300px">
            {{ $t('$download_limitation_info') }}
          </q-tooltip>
        </span>
      </template>
    </ChartFrame>
  </div>
</template>
<script>
import { reactive, toRefs, onMounted, watch } from 'vue'
import { useStore } from 'vuex'

import { $t } from '@/boot/i18n'
import ChartFrame from '@/components/ChartFrame'
import NButton from '@/components/NButton'
import NLegend from '@/components/NLegend'
import { useChart, colorArr } from '@/util/chart.js'
import {
  formatNumUnit,
  formatSalesUnit,
  formatSkuUnit
} from '@/util/numFormat.js'

export const ComparisonOption = {
  YOY: '1',
  RECENT: '2'
}
Object.freeze(ComparisonOption)

export default {
  name: 'Bar1',
  components: {
    ChartFrame,
    NLegend,
    NButton
  },
  props: {
    data: {},
    segmentType: {},
    showType: {},
    showDlall: {
      default: false
    },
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
  emits: ['download', 'research', 'getData'],
  setup(props, { emit }) {
    const state = reactive({
      showNoData: false,
      chartId: 'scale',
      legend: [],
      height: 400,
      selectedComparisonOption: props.fetchedComparisonOption,
      getComparisonOptions,
      segmentTypeMap: {
        category: $t('$trend_tablep4'),
        maker: $t('$trend_tablep5'),
        gender: $t('$trend_tablep6'),
        price_segment: $t('$trend_tablep7'),
        brand: $t('$trend_tablep8')
      }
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

    const { getMyChart, mergeOption, init, legendToggleSelect, resize } =
      useChart({
        type: 'bar',
        id: state.chartId + 'bar',
        unitType: props.showType
      })

    const option = {
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'none'
        },
        formatter: function (params) {
          let html = '<div class="toolTip-table-div"><table><tbody>'

          params.forEach((param) => {
            const nameAttribute =
              param.seriesIndex === 0
                ? `※指定期間:${props.data.dates[0]}〜${
                    props.data.dates[props.data.dates.length - 1]
                  }`
                : `※過去期間:${props.comparisonData.dates[0]}〜${
                    props.comparisonData.dates[
                      props.comparisonData.dates.length - 1
                    ]
                  }`

            html += `
          <tr>
            <td style="color: ${param.color}">${
              param.name
            } ${nameAttribute}</td>
            <td style="text-align: right">${formatValue(param.data.value)}</td>
          </tr>
        `
          })

          html += '</tbody></table></div>'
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

      // 比較元チャートのラベリング
      const label = getLabel(props.showType)
      legend.push({
        title: label,
        name: label,
        isActive: true
      })

      // 比較元チャート用のデータを取得する
      const baseDatasets = props.data.list
      const { baseCharts, mappedBaseCharts } = getBaseChartData(
        baseDatasets,
        props.showType
      )

      // Y 軸に追加する
      yAxisData.push(...baseDatasets.map((item) => item.title))

      // 比較元と比較先グラフを表示する場合
      if (props.isComparisonActive) {
        // 比較先用のラベリング
        const comparisonLabel = getComparisonLabel(
          label,
          state.selectedComparisonOption
        )
        legend.push({
          title: comparisonLabel,
          name: comparisonLabel,
          isActive: true
        })

        // 比較元と比較先チャート用のデータを取得する
        const comparisonDatasets = props.comparisonData.list
        const {
          baseCharts: convertedBaseCharts,
          comparisonCharts,
          newYAxisItems
        } = getChartsData(
          baseDatasets,
          baseCharts,
          mappedBaseCharts,
          comparisonDatasets,
          props.showType
        )

        // 新しい項目がある場合は Y 軸に追加する
        if (newYAxisItems.length > 0) {
          yAxisData.push(...newYAxisItems)
        }

        // 比較元チャートのデータを登録する
        seriesData.push({
          name: label,
          barCategoryGap: 40,
          data: convertedBaseCharts
        })
        // 比較先チャートのデータを登録する
        seriesData.push({
          name: comparisonLabel,
          barCategoryGap: 40,
          data: comparisonCharts
        })

        // 項目毎の高さを調整する
        state.height = baseDatasets.length + yAxisData.length * 1.5 * 28
      } else {
        // 比較元グラフだけ表示する場合
        seriesData.push({
          name: label,
          barCategoryGap: 40,
          data: baseCharts
        })

        // 項目毎の高さを調整する
        state.height = baseDatasets.length * 28
      }

      return {
        legend,
        seriesData,
        yAxisData
      }
    }

    /**
     * 比較元のラベルを返却する
     *
     * @param showType
     * @returns {*}
     */
    function getLabel(showType) {
      return showType === 'sales'
        ? $t('$scale_bar2')
        : showType === 's_item_count'
        ? $t('$sku')
        : $t('$scale_bar3')
    }

    /**
     * 比較先のラベルを返却する
     */
    function getComparisonLabel(baseLabel, comparisonOptionValue) {
      const selectedComparisonOption = getComparisonOptions().find(
        (option) => option.value === comparisonOptionValue
      )
      return `${baseLabel}(${selectedComparisonOption.label})`
    }

    /**
     * 比較元チャート用のデータを返却する
     *
     * @param dataSources
     * @param showType
     * @returns {{baseCharts: *[], mappedBaseCharts: Map<any, any>}}
     */
    function getBaseChartData(dataSources, showType) {
      const baseCharts = []
      const mappedBaseCharts = new Map()

      dataSources.forEach((dataSource) => {
        baseCharts.push({ value: dataSource[showType], info: dataSource.info })
        mappedBaseCharts.set(dataSource.title, dataSource)
      })

      return { baseCharts, mappedBaseCharts }
    }

    /**
     * 比較元と比較先チャート用のデータを返却する
     *
     * @param baseDatasets
     * @param baseCharts
     * @param mappedBaseCharts
     * @param comparisonValues
     * @param showType
     * @returns {{baseCharts, comparisonCharts: *[], newYAxisItems: *[]}}
     */
    function getChartsData(
      baseDatasets,
      baseCharts,
      mappedBaseCharts,
      comparisonValues,
      showType
    ) {
      const comparisonCharts = []
      const mappedComparisonCharts = new Map()
      const newYAxisItems = []

      if (!comparisonValues) {
        return { baseCharts, comparisonCharts, newYAxisItems }
      }

      // 比較データのマッピングを作成
      comparisonValues.forEach((item) => {
        mappedComparisonCharts.set(item.title, item)
      })

      baseDatasets.forEach((data) => {
        const matched = mappedComparisonCharts.get(data.title)
        if (matched) {
          // 比較元のジャンルが比較先に存在する場合, 比較先の値をそのまま追加する
          comparisonCharts.push({
            value: matched[showType],
            info: matched.info
          })
        } else {
          // 比較元のジャンルが比較先に存在しない場合, 比較先の値を 0 で追加する
          comparisonCharts.push({ value: 0, info: data.info })
        }
      })

      comparisonValues.forEach((comparisonValue) => {
        // 比較元に存在せず比較先にだけ存在するジャンルの場合, 比較元は 0 で追加する
        if (!mappedBaseCharts.has(comparisonValue.title)) {
          newYAxisItems.push(comparisonValue.title)
          baseCharts.push({ value: 0, info: comparisonValue.info }) // 比較元
          comparisonCharts.push({
            value: comparisonValue[showType],
            info: comparisonValue.info
          }) // 比較先
        }
      })

      return { baseCharts, comparisonCharts, newYAxisItems }
    }

    function emitDownload(type) {
      emit('download', type)
    }

    function getComparisonChartData() {
      emit('getData', state.selectedComparisonOption)
    }

    onMounted(() => {
      const { legend, seriesData, yAxisData } = geneData()
      option.series = seriesData
      option.yAxis.data = yAxisData
      state.legend = legend

      mergeOption(option)
      init()
      const myChart = getMyChart()

      synchronizeCharts()

      myChart.on('click', function (params) {
        emit('research', {
          segmentType: props.segmentType,
          info: params.data.info
        })
      })
    })

    const store = useStore()
    const getAllAuth = (auth) => {
      return store.getters['example/getAllAuth'](auth)
    }

    /**
     * 指定期間と過去期間の同期設定
     */
    function synchronizeCharts() {
      const myChart = getMyChart()

      // マウスオーバーイベント処理
      myChart.on('mouseover', function (params) {
        myChart.dispatchAction({
          type: 'highlight',
          name: params.name
        })
      })

      // Axis ポインターのイベント処理
      myChart.on('updateAxisPointer', function (params) {
        // グラフのオプションを取得
        const options = myChart.getOption()
        const yAxisData = options.yAxis[0].data

        // 有効なデータインデックスがあるか確認
        if (
          params.dataIndex !== undefined &&
          params.dataIndex >= 0 &&
          params.dataIndex < yAxisData.length
        ) {
          // 選択された項目名を取得
          const selectedItem = yAxisData[params.dataIndex]

          // 全ての項目を非強調表示にする
          yAxisData.forEach((item) => {
            myChart.dispatchAction({
              type: 'downplay',
              name: item
            })
          })

          // 選択項目のみ強調表示
          myChart.dispatchAction({
            type: 'highlight',
            name: selectedItem
          })

          // ツールチップを表示
          myChart.dispatchAction({
            type: 'showTip',
            dataIndex: params.dataIndex
          })
        } else {
          // 範囲外の場合は全て非強調表示
          yAxisData.forEach((item) => {
            myChart.dispatchAction({
              type: 'downplay',
              name: item
            })
          })
        }
      })
    }

    function getSummaryText(value) {
      if (props.showType === 'num') {
        return $t('$scale_bar7', {
          value: formatValue(value)
        })
      } else if (props.showType === 's_item_count') {
        if (props.segmentType === 'category') {
          return ''
        } else {
          return $t('$sku_total', {
            value: formatValue(value)
          })
        }
      } else {
        return $t('$scale_bar6', {
          value: formatValue(value)
        })
      }
    }

    function formatValue(value) {
      let result = ''
      if (props.showType === 'num') {
        result = formatNumUnit(value, 2)
      } else if (props.showType === 's_item_count') {
        result = formatSkuUnit(value, 2)
      } else {
        result = formatSalesUnit(value, 2)
      }
      return result
    }

    // isComparisonActiveの変更を監視
    watch(
      () => props.isComparisonActive,
      (isActive) => {
        if (isActive) {
          // isComparisonActive が true の場合, 比較チャートを描画する
          emit('getData', state.selectedComparisonOption)
        } else {
          emit('getData')
        }
      }
    )

    return {
      ...toRefs(state),
      legendToggleSelect,
      resize,
      formatSalesUnit,
      formatNumUnit,
      emitDownload,
      getAllAuth,
      getSummaryText,
      getComparisonChartData,
      colorArr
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

.total {
  font-size: 16px;
  font-weight: 600;
  padding-top: 12px;
  text-align: center;
}

.btn {
  margin-right: 8px;
}

.comparison-option-select {
  margin-left: 10px;
  margin-right: 3px;
}

.toolTip {
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  height: 22px;
  margin: 0 2px;
  width: 19px;
}

.info-icon {
  color: white;
  padding: 3px;
  font-size: 20px;
}
</style>
