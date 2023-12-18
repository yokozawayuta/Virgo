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
          <font-awesome-icon :icon="['fas', 'chart-pie']" class="b-mr-10" />
          {{ title }}
        </div>
      </template>
      <template #content>
        <div
          :id="chartId + 'pie' + (containOther ? '1' : '0')"
          style="height: 510px; padding: 20px"
          v-if="!showNoData"
        ></div>
        <div v-else class="showNoData">{{ $t('$noData') }}</div>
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

import { cloneDeep } from 'lodash'

import { $t } from 'src/boot/i18n'
import { useChart } from 'src/util/chart.js'
import { numFormat } from 'src/util/numFormat.js'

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
    }
  },
  emits: ['download'],
  setup(props, { emit }) {
    const state = reactive({
      showNoData: false,
      chartId: 'scale'
    })

    const { mergeOption, init, resize } = useChart({
      type: 'pie',
      id: state.chartId + 'pie' + (props.containOther ? '1' : '0')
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

    function geneData() {
      const seriesData = []
      const list = cloneDeep(props.data.list)
      const data = []
      if (props.containOther) {
        if (props.data.total_data) {
          list.push(props.data.total_data.other_sum)
        }
      }
      list.forEach((item) => {
        data.push({ value: item[props.showType], name: item.title })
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

    function getTooltipText(value) {
      if (props.showType === 'sales') {
        return numFormat(value / 1000) + $t('$trend_bar4')
      } else if (props.showType === 's_item_count') {
        return numFormat(value) + $t('$sku_unit')
      } else {
        return numFormat(value) + $t('$trend_bar5')
      }
    }
    return {
      ...toRefs(state),
      resize,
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
}

.total {
  font-weight: 600;
  padding-top: 20px;
  text-align: center;
}

.btn {
  margin-right: 8px;
}
</style>
