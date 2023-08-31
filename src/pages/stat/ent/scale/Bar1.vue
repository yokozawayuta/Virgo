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
        </div>
      </template>
      <template #content>
        <div class="total" v-if="showType === 'num'">
          {{
            $t('$scale_bar7', {
              value: formatNumUnit(data.summary.condition_total, 2)
            })
          }}
        </div>
        <div class="total" v-else>
          {{
            $t('$scale_bar6', {
              value: formatSalesUnit(data.summary.condition_total, 2)
            })
          }}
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
        v-if="
          $store.getters['example/getAllAuthEnt']('CsvDownload') && showDlall
        "
      >
        <NButton
          colorType="white"
          class="btn"
          @click.stop="emitDownload('xls_all')"
          v-if="getAllAuthEnt('XLSall')"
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
import { reactive, toRefs, onMounted } from 'vue'
import { useStore } from 'vuex'

import { $t } from 'src/boot/i18n'
import { useChart } from 'src/util/chart.js'
import { formatNumUnit, formatSalesUnit } from 'src/util/numFormat.js'

import ChartFrame from 'src/components/ChartFrame'
import NButton from 'src/components/NButton'
import NLegend from 'src/components/NLegend'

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
    }
  },
  emits: ['download', 'research'],
  setup(props, { emit }) {
    const state = reactive({
      showNoData: false,
      chartId: 'scale',
      legend: [],
      height: 400,
      segmentTypeMap: {
        category: $t('$trend_tablep4'),
        maker: $t('$trend_tablep5'),
        gender: $t('$trend_tablep6'),
        price_segment: $t('$trend_tablep7')
      }
    })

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
                            <td>${
                              props.showType === 'sales'
                                ? formatSalesUnit(params.data.value, 2)
                                : formatNumUnit(params.data.value, 2)
                            }</td>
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

      const label =
        props.showType === 'sales' ? $t('$scale_bar2') : $t('$scale_bar3')
      legend.push({
        title: label,
        name: label,
        isActive: true
      })
      const data = []
      list.forEach((item) => {
        data.push({ value: item[props.showType], info: item.info })
        yAxisData.push(item.title)
      })
      seriesData.push({
        name: label,
        barCategoryGap: 40,
        data
      })

      state.height = list.length * 28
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
      const myChart = getMyChart()
      myChart.on('click', function (params) {
        emit('research', {
          segmentType: props.segmentType,
          info: params.data.info
        })
      })
    })

    const store = useStore()
    const getAllAuthEnt = (auth) => {
      return store.getters['example/getAllAuthEnt'](auth)
    }
    return {
      ...toRefs(state),
      legendToggleSelect,
      resize,
      formatSalesUnit,
      formatNumUnit,
      emitDownload,
      getAllAuthEnt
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
</style>
