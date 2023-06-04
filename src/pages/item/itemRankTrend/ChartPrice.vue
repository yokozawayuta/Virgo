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
          <div class="q-pt-md"></div>
          <div :id="chartId + 'line2'" :style="styleHeight"></div>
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
      chartColor: {
        normal: {} // (ex.) color: '#7cb5ec80'
      },
      styleBottom: '30px',
      styleHeight: { height: '400px', minHeight: '400px' },
      option: {
        xAxis: { data: [] },
        yAxis: {},
        series: []
      }
    })
    const { mergeOption, init, resize, getOption, setOption, getMyChart } =
      useChart({
        type: 'line',
        id: prop.type === 'month' ? 'monthline2' : 'dayline2',
        unitType: 'sales'
      })

    const generateChart = () => {
      const data = []
      // price
      prop.data.price.forEach((item) => {
        data.push(item.value)
      })
      state.option.series.push({
        name: $t('$price2'),
        data,
        yAxis: 0 // left y-axis
      })
      prop.data.dates.forEach((item) => {
        state.option.xAxis.data.push(item)
      })
      // point
      const data2 = []
      prop.data.point.forEach((item) => {
        data2.push(item.value)
      })
      state.option.series.push({
        name: $t('$point'),
        data: data2,
        yAxis: 1 // right y-axis
      })

      mergeOption(state.option)
      const mergedOption = getOption()
      mergedOption.tooltip = {
        trigger: 'axis',
        formatter: (params) => {
          const date = params[0].axisValue
          const html = params.reduce(
            (html, { color, data, seriesName }) =>
              `${html}
                    <tr>
                      <td style="color:${color}">
                        ${seriesName}
                      </td>
                      <td align="right">
                        ${data}${
                seriesName === $t('$price2') ? $t('$yen') : $t('$multiple')
              }
                      </td>
                    </tr>
                    `,
            ''
          )
          return `
            <div style="color:black; font-weight:700; font-size: 12px;">
              <div>${date}:</div>
              <table>${html}</table>
            </div>`
        }
      }
      mergedOption.title = {
        text: ''
      }
      mergedOption.subtitle = {
        text: ''
      }
      // FIXME: yAxis is not work
      mergedOption.yAxis = [
        {
          title: {
            text: $t('$price2')
          },
          opposite: false
        },
        {
          title: {
            text: $t('$point')
          },
          opposite: true
        }
      ]
      mergedOption.legend = {
        enabled: true,
        verticalAlign: 'bottom'
      }
      mergedOption.grid.bottom = state.styleBottom
      mergedOption.xAxis.labels = {
        step: 1,
        rotation: -45
      }
      mergedOption.plotOptions = {
        spline: {
          marker: {
            radius: 3
          }
        }
      }
      mergedOption.credits = {
        enabled: false
      }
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
