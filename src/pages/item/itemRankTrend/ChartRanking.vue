<template>
  <div>
    <ChartFrame :chartId="chartId" @resize="mResize" @download="emitDownload">
      <template #title>
        <div class="title">
          <q-icon name="fas fa-chart-line"></q-icon>
          {{ $t('$splineChart') }}
        </div>
      </template>
      <template #content>
        <template v-if="!showNoData">
          <div class="chart-title">
            {{ title }}
          </div>
          <div :id="chartId + 'line'" :style="styleHeight"></div>
        </template>
        <div v-else class="showNoData">{{ $t('$noData') }}</div>
      </template>
    </ChartFrame>
  </div>
</template>
<script>
import { defineComponent, reactive, toRefs, nextTick, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { $t } from 'src/boot/i18n'
import { useChart } from 'src/util/chart.js'
// import { numFormat } from 'src/util/numFormat.js'
// import { formatSalesUnit } from 'src/util/numFormat.js'
import ChartFrame from 'src/components/ChartFrame'

export default defineComponent({
  name: 'NewLineChart',
  components: {
    ChartFrame
  },
  props: {
    data: {},
    type: {} // month, day
  },
  emits: ['download'],
  setup(prop, { emit }) {
    const route = useRoute()
    const state = reactive({
      market: route.query.Cpage || 'rakuten',
      title:
        prop.type === 'day'
          ? $t('$daily') + $t('$salesIndexUnitOfThousandYen')
          : $t('$monthly') + $t('$salesIndexUnitOfThousandYen'),
      showNoData: false,
      chartId: prop.type === 'month' ? 'month' : 'day',
      legend: {
        show: true,
        y: 'bottom'
      },
      chartColor: {
        normal: {} // (ex.) color: '#7cb5ec80'
      },
      styleBottom: '30px',
      styleHeight: { height: '400px', minHeight: '400px' },
      option: {
        xAxis: { data: [] },
        series: []
      }
    })
    const { mergeOption, init, resize, getOption, setOption, getMyChart } =
      useChart({
        type: 'line',
        id: prop.type === 'month' ? 'monthline' : 'dayline',
        unitType: 'sales'
      })

    const generateChart = () => {
      prop.data.list[0].category_rank.forEach((item) => {
        const data = []
        item.trend.forEach((item) => {
          data.push(item.rank)
        })
        state.option.series.push({
          name: item.cid_path_title,
          data
        })
      })

      prop.data.dates.forEach((item) => {
        state.option.xAxis.data.push(item.replace('2023-', ''))
      })

      mergeOption(state.option)
      const mergedOption = getOption()
      mergedOption.tooltip = {
        trigger: 'axis',
        formatter: (params) => {
          const date = params[0].axisValue
          const html = params.reduce(
            (html, { color, seriesName, data }) =>
              `${html}
                    <tr>
                      <td style="color:${color}">
                        ${seriesName}
                      </td>
                      <td align="right">
                        ${data}位
                      </td>
                    </tr>`,
            ''
          )
          return `
            <div style="color:black; font-weight:700; font-size: 12px;">
              <div>${date}:</div>
              <table>${html}</table>
            </div>`
        }
      }
      mergedOption.legend = state.legend
      mergedOption.grid.bottom = state.styleBottom
      // mergedOption.yAxis.title = { text: 'a' }
      // mergedOption.type = 'pie'
      // mergedOption.grid.bottom = '30px'
      // mergedOption.grid.left = '100px'
      // mergedOption.yAxis = {}
      // mergedOption.yAxis.title = {
      //   show: true,
      //   text: 'ランキング'
      // }
      // mergedOption.yAxis.labels = {
      //   show: true
      // }
      // mergedOption.yAxis.labels = {
      //   format: '{ value }%',
      //   formatter: function (value) {
      //     return value + '%'
      //   }
      // }
      // mergedOption.yAxis.title = {
      //   text: '利益率'
      // }
      // title: {
      //   text: 'ランキング'
      // }
      //   opposite: true
      // axisLabel: {
      //   formatter: function (value) {
      //     let data = formatSalesUnit(value, 2, true)
      //     data = data.replace('.00', '')
      //     return data
      //   }
      // }
      // mergedOption.yAxis.reversed = true
      // mergedOption.yAxis.tickPositions = [1000, 1]
      // console.log(mergedOption)
      // mergedOption.series[state.option.series.length - 1].itemStyle =
      //   state.chartColor
      // mergedOption.legend = state.legend
      // mergedOption.grid.bottom = state.styleBottom
      // mergedOption.yAxis = {
      //   reversed: true,
      //   tickPositions: [1000, 1],
      //   labels: {
      //     formatter: function () {
      //       if (this.value === 1000) {
      //         return '下限'
      //       } else if (this.value === 1) {
      //         return '上限'
      //       } else {
      //         return this.value
      //       }
      //     }
      //   }
      // }
      // console.log(mergedOption.yAxis)
      // mergedOption.yAxis = {
      //   type: 'value',
      //   splitLine: {
      //     show: true
      //   },
      //   zlevel: 0,
      //   axisLabel: {
      //     color: '#000',
      //     fontStyle: 'normal',
      //     fontWeight: 'normal',
      //     fontFamily: 'Helvetica',
      //     fontSize: 10
      //   }
      // }
      console.log(mergedOption)
      setOption(mergedOption)
      //
      init()
    }

    onMounted(() => {
      if (!prop.data) {
        state.showNoData = true
      } else {
        state.showNoData = false
        nextTick(() => {
          generateChart()
        })
      }
    })

    const mResize = () => {
      if (getMyChart()) {
        resize()
      }
    }
    const emitDownload = (type) => {
      emit('download', type)
    }

    return {
      mResize,
      emitDownload,
      ...toRefs(state)
    }
  }
})
</script>
<style scoped lang="scss">
.showNoData {
  line-height: 60px;
  text-align: center;
}
</style>
