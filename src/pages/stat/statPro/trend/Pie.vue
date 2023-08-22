<template>
  <div>
    <ChartFrame :chartId="chartId" @resize="resize" @download="emitDownload">
      <template #title>
        <div class="title">
          <font-awesome-icon :icon="['fas', 'chart-pie']" class="b-mr-10" />
          カテゴリ別シェア(期間全体)
        </div>
      </template>
      <template #content>
        <div
          :id="chartId + 'pie'"
          style="height: 400px; padding: 20px"
          v-if="!showNoData"
        ></div>
        <div v-else class="showNoData">{{ $t('$noData') }}</div>
      </template>
    </ChartFrame>
  </div>
</template>
<script>
import { reactive, toRefs, onMounted } from 'vue'

import { cloneDeep } from 'lodash'

import { useChart } from 'src/util/chart.js'
import { getShare } from 'src/util/numFormat.js'

import ChartFrame from 'src/components/ChartFrame'

export default {
  name: 'Pie1',
  components: {
    ChartFrame
  },
  props: {
    data: {},
    showType: {}
  },
  emits: ['download'],
  setup(props, { emit }) {
    const state = reactive({
      showNoData: false,
      chartId: 'trend'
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
                           <div>${params.name}</div>
                        </div>
                        <div style="display:flex">
                        販売シェア：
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
      const list = cloneDeep(props.data.list)
      const data = []
      list.forEach((item, index) => {
        data.push({
          value: item.total[props.showType],
          share: item.total[props.showType + '_share'],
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

    return {
      ...toRefs(state),
      resize,
      emitDownload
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
