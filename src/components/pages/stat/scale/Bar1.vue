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
        <div class="dateRange" v-if="dateRangeText">
          {{ $t('$dateRange') }}: {{ dateRangeText }}
        </div>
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
import { reactive, toRefs, onMounted, computed } from 'vue'
import { useStore } from 'vuex'

import dayjs from 'dayjs'

import ChartFrame from '@/components/ChartFrame'
import NButton from '@/components/NButton'
import { useChart, colorArr } from '@/util/chart.js'
import {
  formatNumUnit,
  formatSalesUnit,
  numFormat
} from '@/util/numFormat.js'
// import { $t } from '@/boot/i18n'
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

    const dateRangeText = computed(() => {
      if (props.data?.data?.date_start && props.data?.data?.date_end) {
        return (
          dayjs(props.data.data.date_start).format('YYYY-MM') +
          ' ~ ' +
          dayjs(props.data.data.date_end).format('YYYY-MM')
        )
      }
      return ''
    })

    return {
      ...toRefs(state),
      legendToggleSelect,
      resize,
      formatSalesUnit,
      formatNumUnit,
      emitDownload,
      numFormat,
      getAllAuth,
      dateRangeText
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

.dateRange {
  color: rgb(0 0 0 / 40%);
  display: flex;
  font-size: 12px;
  font-weight: 700;
  justify-content: center;
  margin-bottom: 0;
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
