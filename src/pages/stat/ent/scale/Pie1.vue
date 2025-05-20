<template>
  <div>
    <ComparisonChartsCommonLayout :showComparisonChart="isComparisonActive">
      <template #comparison-chart>
        <!-- 比較先のチャート -->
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
                :icon="['fas', 'chart-pie']"
                :class="{
                  'b-mr-5': isComparisonActive,
                  'b-mr-10': !isComparisonActive
                }"
              />
              {{ title }}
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
            <div class="total">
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
              :id="compChartId + 'pie' + (containOther ? '1' : '0')"
              style="height: 510px; padding: 20px"
              v-if="comparisonData.list && comparisonData.list.length > 0"
            ></div>
            <div v-else class="showNoData">{{ $t('$noData') }}</div>
          </template>

          <template
            #btns
            v-if="$store.getters['example/getAllAuth']('Download') && showDlall"
          >
            <NButton
              colorType="white"
              class="btn"
              @click.stop="emitComparisonDataDownload('xls_all')"
              v-if="getAllAuth('Download')"
            >
              <q-icon class="fas fa-download q-mr-xs"></q-icon>
              XLS ALL
            </NButton>

            <NButton
              colorType="white"
              class="btn"
              @click.stop="emitComparisonDataDownload('xls')"
            >
              <q-icon class="fas fa-download q-mr-xs"></q-icon>
              XLS DL
            </NButton>

            <NButton
              colorType="white"
              class="btn"
              @click.stop="emitComparisonDataDownload('csv')"
            >
              <q-icon class="fas fa-download q-mr-xs"></q-icon>
              CSV DL
            </NButton>
          </template>
        </ChartFrame>
      </template>

      <template #main-chart>
        <!-- 比較元(オリジナル)のチャート -->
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
                :icon="['fas', 'chart-pie']"
                class="b-mr-10"
                size="5x"
              />
              {{ title }}
            </div>
          </template>
          <template #content>
            <div class="total">
              <template v-if="isComparisonActive">
                {{ $t('$stat_comparison_specified_period') }}
              </template>
            </div>

            <div
              :id="chartId + 'pie' + (containOther ? '1' : '0')"
              style="height: 510px; padding: 20px"
              v-if="!showNoData"
            ></div>
            <div v-else class="showNoData">{{ $t('$noData') }}</div>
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
        </ChartFrame>
      </template>
    </ComparisonChartsCommonLayout>
  </div>
</template>
<script>
import { onBeforeUnmount, onMounted, reactive, toRefs, watch } from 'vue'
import { useStore } from 'vuex'

import { cloneDeep } from 'lodash'

import { $t } from '@/boot/i18n'
import ChartFrame from '@/components/ChartFrame'
import ComparisonChartsCommonLayout from '@/components/ComparisonChartsCommonLayout'
import NButton from '@/components/NButton'
import { useChart, colorArr } from '@/util/chart.js'
import { numFormat } from '@/util/numFormat.js'

export const ComparisonOption = {
  YOY: '1',
  RECENT: '2'
}
Object.freeze(ComparisonOption)

export default {
  name: 'Pie1',
  components: {
    ChartFrame,
    NButton,
    ComparisonChartsCommonLayout
  },
  props: {
    data: {},
    segmentType: {},
    showType: {},
    containOther: {
      default: false
    },
    title: {
      default() {
        return ''
      }
    },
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
  emits: ['download', 'getData'],
  setup(props, { emit }) {
    const state = reactive({
      showNoData: false,
      chartId: 'scale',
      compChartId: 'scale_comp',
      selectedComparisonOption: props.fetchedComparisonOption,
      getComparisonOptions,
      colorMap: {}, // カテゴリ名と色を紐づけるマップ
      mainResizeObserver: null,
      compResizeObserver: null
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
      type: 'pie',
      id: state.chartId + 'pie' + (props.containOther ? '1' : '0')
    })

    const comparisonChartInstance = useChart({
      type: 'pie',
      id: state.compChartId + 'pie' + (props.containOther ? '1' : '0')
    })

    const option = {
      tooltip: {
        formatter: function (params) {
          const data = `
                        <table>
                          <tbody>
                           <tr>
                           <td style="color: ${params.color}">${
            params.name
          }:</td>
                            <td>${getTooltipText(params.data.value)}</td>
                            </tr>
                            </tbody>
                        </table>
                        `
          const html = '<div class="toolTip-table-div">' + data + '</div>'
          return html
        }
      },
      series: []
    }

    /**
     * カラーマップを生成する
     *
     * @returns {{}}
     */
    function generateColorMap() {
      const colorMap = {}
      const allCategories = new Set()

      // 比較元データからカテゴリを収集
      if (props.data.list) {
        props.data.list.forEach((item) => {
          allCategories.add(item.title)
        })
      }

      // 比較先データからカテゴリを収集
      if (props.comparisonData.list) {
        props.comparisonData.list.forEach((item) => {
          allCategories.add(item.title)
        })
      }

      // その他カテゴリがある場合は追加
      if (props.containOther) {
        allCategories.add(props.data.total_data?.other_sum?.title)
        allCategories.add(props.comparisonData.total_data?.other_sum?.title)
      }

      // カラーパレット
      const colors = [...new Set(colorArr)]

      // カテゴリごとに色を割り当て
      Array.from(allCategories)
        .filter(Boolean)
        .forEach((category, index) => {
          colorMap[category] = colors[index % colors.length]
        })

      return colorMap
    }

    function geneData(listData = props.data.list, isCompDrawing) {
      const seriesData = []
      const list = cloneDeep(listData)
      const data = []
      if (props.containOther) {
        if (!isCompDrawing && props.data.total_data) {
          list.push(props.data.total_data.other_sum)
        }
        if (isCompDrawing && props.comparisonData.total_data) {
          list.push(props.comparisonData.total_data.other_sum)
        }
      }
      list.forEach((item) => {
        data.push({
          value: item[props.showType],
          name: item.title,
          itemStyle: {
            color: state.colorMap[item.title] // 色マップから色を取得する
          }
        })
      })
      seriesData.push({
        name: 'NoSense',
        data,
        label: {
          normal: {
            formatter: '{b}:{d}%'
          }
        }
      })

      return {
        seriesData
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

    function drawChart(isCompDrawing = false) {
      let chartInstance
      let listData
      let chartId

      if (!Object.keys(state.colorMap).length) {
        state.colorMap = generateColorMap()
      }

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
      const element = document.getElementById(
        chartId + 'pie' + (props.containOther ? '1' : '0')
      )
      if (!element) {
        return // 要素が存在しない場合は処理を中止する
      }

      const { mergeOption, init } = chartInstance

      const { seriesData } = geneData(listData, isCompDrawing)
      option.series = seriesData

      mergeOption(option)
      init()

      // チャートのサイズ変更を検知
      if (isCompDrawing) {
        state.compResizeObserver = new ResizeObserver(() => {
          adjustLegendPosition(chartInstance)
        })
        state.compResizeObserver.observe(element)
      } else {
        state.mainResizeObserver = new ResizeObserver(() => {
          adjustLegendPosition(chartInstance)
        })
        state.mainResizeObserver.observe(element)
      }
    }

    onMounted(() => {
      drawChart()

      if (props.comparisonData.list?.length > 0) {
        drawChart(true)
      }
    })

    // when check box is checked, fetch comparison data
    watch(
      () => props.isComparisonActive,
      (updatedValue) => {
        if (updatedValue) {
          getComparisonChartData()
        }
      }
    )

    // watch for changes in comparison data
    watch(
      () => props.comparisonData,
      (newValue) => {
        if (newValue.list?.length > 0 && props.isComparisonActive) {
          drawChart(true)
        }
      },
      { deep: true }
    )

    // データが変更された時にカラーマップを更新
    watch(
      () => [props.data, props.comparisonData],
      () => {
        if (
          (props.data.list?.length > 0 ||
            props.comparisonData.list?.length > 0) &&
          props.isComparisonActive
        ) {
          state.colorMap = generateColorMap()
        }
      },
      { deep: true }
    )

    onBeforeUnmount(() => {
      if (state.mainResizeObserver) {
        state.mainResizeObserver.disconnect()
      }
      if (state.compResizeObserver) {
        state.compResizeObserver.disconnect()
      }
    })

    const store = useStore()
    const getAllAuth = (auth) => {
      return store.getters['example/getAllAuth'](auth)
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

    function getLegendHeight(chartInstance) {
      const { getMyChart } = chartInstance
      const mychart = getMyChart()
      const legendModel = mychart.getModel().getComponent('legend')
      const legendView = mychart.getViewOfComponentModel(legendModel)
      const { height } = legendView.group.getBoundingRect()
      return height + 40
    }

    function adjustLegendPosition(chartInstance) {
      const { getOption, setOption, init } = chartInstance
      const mergedOption = getOption()
      mergedOption.grid.bottom = getLegendHeight(chartInstance)
      setOption(mergedOption)
      init()
    }

    return {
      ...toRefs(state),
      resizeMainChart: mainChartInstance.resize,
      resizeComparisonChart: comparisonChartInstance.resize,
      emitDownload,
      emitComparisonDataDownload,
      getComparisonChartData,
      getAllAuth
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
  font-weight: 600;
  padding-top: 20px;
  text-align: center;
}

.btn {
  margin-right: 8px;
}

.comparison-option-select {
  margin-left: 8px;
  margin-right: 3px;
}

.showNoData {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 510px;
}
</style>
