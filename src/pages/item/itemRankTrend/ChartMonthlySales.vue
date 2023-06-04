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
import { numFormat } from 'src/util/numFormat.js'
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
        series: [],
        tooltip: {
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
                        ${numFormat(data / 1000)}${$t('$thousandYen')}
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
      }
    })
    const { mergeOption, init, resize, getOption, setOption, getMyChart } =
      useChart({
        type: 'line',
        id: prop.type === 'month' ? 'monthline' : 'dayline',
        unitType: 'sales'
      })

    const generateChart = () => {
      prop.data.list.forEach((item) => {
        const data = []
        item.trend?.forEach((i) => {
          data.push(i.sales)
          state.option.xAxis.data.push(i.date)
        })
        state.option.series.push({
          name: item.info.item_title,
          data
          // itemColor: 'red'
        })
      })
      mergeOption(state.option)
      const mergedOption = getOption()
      mergedOption.series[state.option.series.length - 1].itemStyle =
        state.chartColor
      mergedOption.legend = state.legend
      mergedOption.grid.bottom = state.styleBottom
      setOption(mergedOption)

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
