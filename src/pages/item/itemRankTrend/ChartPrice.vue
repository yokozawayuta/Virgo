<template>
  <div>
    <ChartFrame :chartId="chartId" @resize="mResize" @download="emitDownload">
      <template #title>
        <div class="title">
          <q-icon name="fas fa-chart-line"></q-icon>
          {{ $t('$splineChart') }}
        </div>
      </template>
      <template #btns>
        <div class="q-mr-xs" v-if="getAllAuthPro('CsvDownload')">
          <NButton
            colorType="white"
            class="btn"
            @click.stop="emitDownload('xls')"
          >
            <q-icon class="fas fa-download q-mr-xs"></q-icon>
            XLS DL
          </NButton>
        </div>
        <div class="q-mr-md" v-if="getAllAuthPro('CsvDownload')">
          <NButton
            colorType="white"
            class="btn"
            @click.stop="emitDownload('csv')"
          >
            <q-icon class="fas fa-download q-mr-xs"></q-icon>
            CSV DL
          </NButton>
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
import store from 'src/store/index.js'
import { $t } from 'src/boot/i18n'

import { useChart } from 'src/util/chart.js'
import { numFormat } from 'src/util/numFormat'

import ChartFrame from 'src/components/ChartFrame'
import NButton from 'src/components/NButton'

export default defineComponent({
  name: 'NewLineChart',
  components: {
    ChartFrame,
    NButton
  },
  props: {
    data: {},
    type: {}
  },
  emits: ['download'],
  setup(prop, { emit }) {
    const route = useRoute()
    const state = reactive({
      market: route.query.Cpage || 'rakuten',
      title: $t('$daily') + $t('$salesIndexUnitOfThousandYen'),
      showNoData: false,
      chartId: 'day',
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
        id: 'dayline2',
        unitType: 'sales'
      })

    const generateChart = () => {
      const priceData = []
      prop.data.price.forEach((item) => {
        priceData.push(item.value)
      })
      state.option.series.push({
        name: $t('$price2'),
        data: priceData,
        yAxisIndex: 0,
        symbol: 'circle',
        symbolSize: 7
      })
      prop.data.dates.forEach((item) => {
        state.option.xAxis.data.push(item)
      })
      const pointData = []
      prop.data.point.forEach((item) => {
        pointData.push(item.value)
      })
      state.option.series.push({
        name: $t('$point'),
        data: pointData,
        yAxisIndex: 1,
        symbol: 'square',
        symbolSize: 7
      })

      mergeOption(state.option)
      const mergedOption = getOption()
      mergedOption.yAxis = [
        {
          name: '価格（円）',
          type: 'value',
          position: 'left',
          nameLocation: 'middle',
          nameGap: 60,
          nameRotate: 90,
          axisLabel: {
            color: '#000',
            fontStyle: 'normal',
            fontWeight: 'normal',
            fontFamily: 'Helvetica',
            fontSize: 11
          }
        },
        {
          name: 'ポイント（倍）',
          type: 'value',
          min: 0,
          max: 12,
          position: 'right',
          nameLocation: 'middle',
          nameGap: 30,
          nameRotate: -90,
          axisLabel: {
            color: '#000',
            fontStyle: 'normal',
            fontWeight: 'normal',
            fontFamily: 'Helvetica',
            fontSize: 11
          },
          splitLine: {
            show: false
          }
        }
      ]
      mergedOption.tooltip = {
        trigger: 'axis',
        formatter: (params) => {
          const date = params[0].axisValue

          let html = `<div style="color:black; font-weight:700; font-size: 12px;"><div>${date}:</div><table>`
          params.forEach((item) => {
            html += `<tr><td style="color:${item.color}">${
              item.seriesName
            }</td><td align="right">${numFormat(item.data)}${
              item.seriesName === $t('$price2') ? $t('$yen') : $t('$multiple')
            }</td></tr>`
          })
          html += '</table></div>'
          return html
        }
      }

      mergedOption.legend = {
        bottom: '10'
      }
      mergedOption.grid.left = '40px'
      mergedOption.grid.right = '40px'
      mergedOption.grid.bottom = '40px'
      mergedOption.xAxis.labels = {
        step: 1,
        rotation: -45
      }
      const isSaturday = (day) => new Date(day).getDay() === 6
      const isSunday = (day) => new Date(day).getDay() === 0
      mergedOption.xAxis.axisLabel.color = (day) =>
        isSunday(day) ? '#FF7113' : isSaturday(day) ? '#2B5FCB' : '#666666'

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
    const getAllAuthPro = (auth) => {
      return store.getters['example/getAllAuthPro'](auth)
    }
    return {
      getAllAuthPro,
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
