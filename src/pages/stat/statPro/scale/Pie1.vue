<template>
  <div>
    <ChartFrame :chartId="chartId" @resize="resize" @download="emitDownload">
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
        v-if="
          !$store.getters['example/getAllAuthPro']('CsvDownloadForbidden') &&
          showDlall
        "
      >
        <NormalBtn
          class="btn"
          label="XLS ALL"
          iconLeft="fas fa-download"
          @click.stop="emitDownload('xls_all')"
          v-if="getAllAuthEnt('XLSall')"
        ></NormalBtn>
        <NormalBtn
          class="btn"
          label="XLS DL"
          iconLeft="fas fa-download"
          @click.stop="emitDownload('xls')"
        ></NormalBtn>
        <NormalBtn
          class="btn"
          label="CSV DL"
          iconLeft="fas fa-download"
          @click.stop="emitDownload('csv')"
        ></NormalBtn>
      </template>
    </ChartFrame>
  </div>
</template>
<script>
import { reactive, toRefs, onMounted } from 'vue'
import { useStore } from 'vuex'

import { cloneDeep } from 'lodash'

import { $t } from 'src/boot/i18n'
import { useChart } from 'src/util/chart.js'
import {
  getShare,
  formatSalesUnit,
  formatNumUnit,
  numFormat
} from 'src/util/numFormat.js'

import ChartFrame from 'src/components/ChartFrame'
import NormalBtn from 'src/components/NormalBtn'
export default {
  name: 'Pie1',
  components: {
    ChartFrame,
    NormalBtn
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
          const data = `<div>
                           <div>${params.name}:</div>
                        </div>
                        <div style="display:flex">
                          <div>${
                            props.showType === 'sales'
                              ? $t('$scale_pie3')
                              : $t('$trend_table8')
                          } </div>
                         <div style="margin-left:30px">${getShare(
                           params.data.share
                         )}</div>
                        </div>
                        `
          const html =
            '<div style="font-size:10px; font-weight: 700; color:#000">' +
            data +
            '</div>'
          return html
        }
      },
      series: []
    }

    function geneData() {
      const seriesData = []
      let list = cloneDeep(props.data.list)
      if (props.isTg && !getAllAuthPro('StatSimpleController')) {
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
    const getAllAuthEnt = (auth) => {
      return store.getters['example/getAllAuthEnt'](auth)
    }

    const getAllAuthPro = (auth) => {
      return store.getters['example/getAllAuthPro'](auth)
    }

    return {
      ...toRefs(state),
      resize,
      emitDownload,
      formatSalesUnit,
      formatNumUnit,
      numFormat,
      getAllAuthEnt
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
