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
import { useChart } from '@/util/chart.js'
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
        // trigger: 'axis',
        // confine: true,
        formatter: function (params) {
          const data = `
                          <table>
                          <tbody>
                           <tr>
                           <td>${params.name}:</td>
                            <td>${formatValue(params.data.value)}</td>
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

      const list = props.data.list
      const label = getLabel(props.showType)

      legend.push({
        title: label,
        name: label,
        isActive: true
      })

      const { chartValues: data, mappedValues: listMap } = getBaseChartData(list, props.showType);

      yAxisData.push(...list.map(item => item.title));
      seriesData.push({
        name: label,
        barCategoryGap: 40,
        data
      })

      // 比較グラフ用
      if (props.isComparisonActive) {
        const list2 = props.comparisonData.list

        const comparisonLabel = getComparisonLabel(label, state.selectedComparisonOption);

        legend.push({
          title: comparisonLabel,
          name: comparisonLabel,
          isActive: true,
        })

        const { data: comparisonData, newYAxisItems } = mergeChartData(data, listMap, list2, props.showType)

        // 新しい項目がある場合は Y 軸に追加する
        if (newYAxisItems.length > 0) {
          yAxisData.push(...newYAxisItems)
        }

        seriesData.push({
          name: comparisonLabel,
          barCategoryGap: 40,
          data: comparisonData
        })
      }


      state.height = list.length * 28 * (props.isComparisonActive ? 1.5 : 1)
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
        option => option.value === comparisonOptionValue
      );
      return `${baseLabel}(${selectedComparisonOption.label})`;
    }

    /**
     * 比較元用のデータを返却する
     *
     * @param dataSources
     * @param showType
     * @returns {{chartValues: *[], mappedValues: Map<any, any>}}
     */
    function getBaseChartData(dataSources, showType) {
      const chartValues = [];
      const mappedValues = new Map();

      dataSources.forEach((dataSource) => {
        chartValues.push({ value: dataSource[showType], info: dataSource.info });
        mappedValues.set(dataSource.info.cid_path, dataSource);
      });

      return { chartValues, mappedValues };
    }

    /**
     * 比較元と比較先データのマージ
     *
     * @param baseValues
     * @param mappedBaseValues
     * @param comparisonValues
     * @param showType
     * @returns {{data: *[], newYAxisItems: *[]}}
     */
    function mergeChartData(baseValues, mappedBaseValues, comparisonValues, showType) {
      const data = [];
      const newYAxisItems = [];
      const mappedComparisonValues = new Map();

      // 比較データのマッピングを作成
      comparisonValues.forEach((item) => {
        mappedComparisonValues.set(item.info.cid_path, item);
      });

      baseValues.forEach((item) => {
        const matched = mappedComparisonValues.get(item.info.cid_path);
        if (matched) {
          // 比較元のジャンルが比較先に存在する場合, 比較先の値をそのまま追加する
          data.push({ value: matched[showType], info: matched.info });
        } else {
          // 比較元のジャンルが比較先に存在しない場合, 比較先の値を 0 で追加する
          data.push({ value: 0, info: item.info });
        }
      });

      comparisonValues.forEach((comparisonValue) => {
        if (!mappedBaseValues.has(comparisonValue.info.cid_path)) {
          newYAxisItems.push(comparisonValue.title);
          // 比較元に存在せず比較先にだけ存在するジャンルの場合, 比較元は 0 で追加する
          baseValues.push(comparisonValue);
          data.push({ value: comparisonValue[showType], info: comparisonValue.info });
        }
      });

      return { data, newYAxisItems };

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
    watch(() => props.isComparisonActive, (isActive) => {
      if (!isActive) {
        // isComparisonActive が false になった場合, 比較データの series を削除し, チャートを再描画する
        emit('getData', state.selectedComparisonOption)
      }
    })

    return {
      ...toRefs(state),
      legendToggleSelect,
      resize,
      formatSalesUnit,
      formatNumUnit,
      emitDownload,
      getAllAuth,
      getSummaryText,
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
</style>
