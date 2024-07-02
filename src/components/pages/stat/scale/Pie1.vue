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
          <!-- <q-icon name="fas fa-chart-pie"></q-icon> -->
          <font-awesome-icon :icon="['fas', 'chart-pie']" class="b-mr-10" />
          {{ $t('$scale_pie4') }}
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
        <template v-else-if="isTg && !isSimple">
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
          :id="chartId + 'pie'"
          style="height: 400px; padding: 20px"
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

import { cloneDeep } from 'lodash'

import { useChart } from 'src/util/chart.js'
import {
  getShare,
  formatSalesUnit,
  formatNumUnit,
  numFormat
} from 'src/util/numFormat.js'

import ChartFrame from 'src/components/ChartFrame'
import NButton from 'src/components/NButton'
export default {
  name: 'Pie1',
  components: {
    ChartFrame,
    NButton
  },
  props: {
    data: {},
    segmentType: {},
    showType: {},
    isTg: {},
    isSimple: {},
    showDlall: { default: false }
  },
  emits: ['download'],
  setup(props, { emit }) {
    const state = reactive({
      showNoData: false,
      chartId: 'scale'
    })

    const { mergeOption, init, resize } = useChart({
      type: 'pie',
      id: state.chartId + 'pie'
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
                            <td>${getShare(params.data.share)}</td>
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

    function geneData() {
      const seriesData = []
      let list = cloneDeep(props.data.list)
      if (props.isTg && !getAllAuth('StatSimple')) {
        list = list.slice(0, 20)
      }
      const data = []
      list.forEach((item, index) => {
        data.push({
          value: item[props.showType],
          share: item[props.showType + '_share'],
          name: item.title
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
    onMounted(() => {
      const { seriesData } = geneData()
      option.series = seriesData

      mergeOption(option)
      init()
    })
    const store = useStore()

    const getAllAuth = (auth) => {
      return store.getters['example/getAllAuth'](auth)
    }

    return {
      ...toRefs(state),
      resize,
      emitDownload,
      formatSalesUnit,
      formatNumUnit,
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
}

.total {
  font-size: 16px;
  font-weight: 600;
  padding-top: 20px;
  text-align: center;
}

.btn {
  margin-right: 8px;
}
</style>
