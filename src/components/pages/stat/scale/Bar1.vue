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
          <!-- <q-icon name="fas fa-chart-bar"></q-icon> -->
          <font-awesome-icon :icon="['fas', 'chart-bar']" class="b-mr-10" />
          {{ $t('$scale_bar4') }}
        </div>
      </template>
      <template #content>
        <template v-if="!isTg">
          <div class="total" v-if="showType === 'sales'">
            {{
              $t('$scale_bar6', {
                value: formatSalesUnit(data.summary.condition_total, 2)
              })
            }}
          </div>
          <div class="total" v-else>
            {{
              $t('$scale_bar5', {
                value: numFormat(data.summary.condition_total)
              })
            }}
          </div>
        </template>
        <template v-else>
          <div class="total" v-if="showType === 'sales'">
            {{
              $t('$maker1', {
                value1: formatSalesUnit(data.summary.top_total, 2),
                value2: formatSalesUnit(data.summary.condition_total, 2)
              })
            }}
          </div>
          <div class="total" v-else>
            {{
              $t('$maker8', {
                value: numFormat(data.summary.condition_total)
              })
            }}
          </div>
        </template>
        <div
          :id="chartId + 'bar'"
          :style="{ height: height + 'px', minHeight: '400px' }"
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
  </div>
</template>
<script>
import { reactive, toRefs, onMounted } from 'vue'
import { useStore } from 'vuex'

import { useChart, colorArr } from 'src/util/chart.js'
import {
  formatNumUnit,
  formatSalesUnit,
  numFormat
} from 'src/util/numFormat.js'

import ChartFrame from 'src/components/ChartFrame'
import NButton from 'src/components/NButton'
// import { $t } from 'src/boot/i18n'
export default {
  name: 'Bar1',
  components: {
    ChartFrame,
    NButton
  },
  props: {
    data: {},
    segmentType: {},
    showType: {},
    isTg: {},
    showDlall: { default: false }
  },
  emits: ['download'],
  setup(props, { emit }) {
    const state = reactive({
      showNoData: false,
      chartId: 'scale',
      legend: [],
      height: 400
    })

    const {
      getMyChart,
      mergeOption,
      init,
      legendToggleSelect,
      resize,
      getOption,
      setOption
    } = useChart({
      type: 'bar',
      id: state.chartId + 'bar',
      unitType: props.showType
    })

    const option = {
      tooltip: {
        // trigger: 'axis',
        // confine: true,
        formatter: function (params) {
          const data = `<table>
                          <tbody>
                           <tr>
                            <td style="color:${params.color}">${
            params.name
          }:</td>
                            <td>${
                              props.showType === 'sales'
                                ? formatSalesUnit(params.data.value, 2)
                                : formatNumUnit(params.data.value, 2)
                            }</td>
                            </tr>
                            </tbody>
                        </table>
                        
                        `
          const html = '<div class="toolTip-table-div">' + data + '</div>'
          return html
        }
      },
      yAxis: { data: [] },
      series: []
    }

    function geneData() {
      const seriesData = []
      const yAxisData = []

      let list = props.data.list
      if (props.isTg && !getAllAuth('StatSimple')) {
        list = list.slice(0, 20)
      }

      const data = []
      list.forEach((item) => {
        data.push({ value: item[props.showType], info: item.info })
        yAxisData.push(item.title)
      })
      seriesData.push({
        name: '',
        data
      })
      state.height = list.length * 25
      return {
        seriesData,
        yAxisData
      }
    }

    function emitDownload(type) {
      emit('download', type)
    }
    onMounted(() => {
      const { seriesData, yAxisData } = geneData()
      option.series = seriesData
      option.yAxis.data = yAxisData

      mergeOption(option)
      const mergedOption = getOption()
      mergedOption.series[0].itemStyle = {
        normal: {
          color: function (colors) {
            return colorArr[colors.dataIndex]
          }
        }
      }
      setOption(mergedOption)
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
    return {
      ...toRefs(state),
      legendToggleSelect,
      resize,
      formatSalesUnit,
      formatNumUnit,
      emitDownload,
      numFormat,
      getAllAuth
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
  font-weight: 600;
  padding-top: 16px;
  text-align: center;
}

.btn {
  margin-right: 8px;
}
</style>
