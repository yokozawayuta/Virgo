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
        state.option.xAxis.data.push(item)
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
      mergedOption.title = {
        text: ''
      }
      mergedOption.subtitle = {
        text: ''
      }
      mergedOption.legend = {
        enabled: true,
        verticalAlign: 'top',
        margin: 30
      }
      mergedOption.grid.bottom = state.styleBottom
      mergedOption.xAxis.labels = {
        step: 1,
        rotation: -45
      }
      mergedOption.yAxis = [
        {
          type: 'value',
          // FIXME: yAxis reversed is not work.
          reversed: true,
          min: 1,
          splitLine: {
            show: true
          },
          zlevel: 0,
          axisLabel: {
            color: '#000',
            fontStyle: 'normal',
            fontWeight: 'normal',
            fontFamily: 'Helvetica',
            fontSize: 10
          }
        }
      ]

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
