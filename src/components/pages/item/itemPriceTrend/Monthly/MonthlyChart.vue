<template>
  <ChartFrame id="monthly-chart" @resize="resize" @download="download">
    <template #title>
      <q-icon name="fa fa-fw aj_panel-header-icon-primary fa-th-list"></q-icon>
      {{ $t('$scale_bar4') }}
    </template>
    <template #btns>
      <div class="q-mr-xs" v-if="getAllAuthPro('CsvDownload')">
        <NButton colorType="white" class="btn" @click.stop="download('xls')">
          <q-icon class="fas fa-download q-mr-xs"></q-icon>
          XLS DL
        </NButton>
      </div>
      <div class="q-mr-md" v-if="getAllAuthPro('CsvDownload')">
        <NButton colorType="white" class="btn" @click.stop="download('csv')">
          <q-icon class="fas fa-download q-mr-xs"></q-icon>
          CSV DL
        </NButton>
      </div>
    </template>
    <template #content>
      <div class="chart-title">売上指数（月）</div>
      <div id="monthly-trend-bar-chart" :style="{ minHeight: '400px' }"></div>
    </template>
  </ChartFrame>
</template>

<script>
import { defineComponent, onMounted, watch } from 'vue'

import { $t } from 'src/boot/i18n'
import store from 'src/store/index.js'
import { useChart } from 'src/util/chart.js'
import { numFormat } from 'src/util/numFormat.js'

import ChartFrame from 'src/components/ChartFrame.vue'
import NButton from 'src/components/NButton.vue'

export default defineComponent({
  components: {
    ChartFrame,
    NButton
  },
  emits: ['downloadMonth'],
  props: {
    isLoading: {
      type: Boolean,
      require: true
    },
    resultState: { require: true }
  },
  setup(props, { emit }) {
    const { mergeOption, drawChart, getOption, setOption, resize } = useChart({
      type: 'bar',
      id: 'monthly-trend-bar-chart'
    })

    const tooltipHtml = (params) => {
      const value = `${numFormat(params[0].data.value)}${$t('$kunit')}`
      const toolHtml = `
        <div style="font-size:10px; font-weight: 700; color:#000">
          <div>
            <p>${params[0].data.date}</p>
          </div>
          <div>
            <p>${$t('$trend_table4')}:${value}</p>
          </div>
        </div>
      `
      return toolHtml
    }

    const option = {
      title: { text: '', left: 'center' },
      grid: {
        top: '40px',
        left: '30px',
        bottom: '30px'
      },
      legend: {
        show: false,
        y: 'bottom'
      },
      tooltip: {
        trigger: 'axis',
        formatter: tooltipHtml
      },
      yAxis: {
        data: [],
        position: 'left',
        inverse: false,
        type: 'value',
        nameLocation: 'middle',
        nameRotate: 90,
        splitLine: { show: true },
        axisLabel: {
          color: '#000',
          fontStyle: 'normal',
          fontWeight: 'normal',
          fontFamily: 'Helvetica',
          fontSize: 11,
          formatter: function (value) {
            // 1000以上の場合は"k"単位で表示
            return value >= 1000 ? `${(value / 1000).toFixed(0)}k` : value
          }
        }
      },
      xAxis: {
        type: 'category',
        splitLine: { show: false },
        axisLabel: {
          fontSize: '12px',
          fontFamily: 'sans-serif'
        },
        labels: {
          step: 1,
          rotation: 90
        }
      },
      series: []
    }

    const updateOption = () => {
      const updatedOption = getOption()

      const salesData = props.resultState.monthly.map((value) => ({
        date: value.date,
        value: value.sales
      }))

      updatedOption.series = [{ name: '', data: salesData }]
      const dateArr = props.resultState.monthly.map((value) => value.date)
      updatedOption.xAxis.data = dateArr
      const oriOption = getOption()

      mergeOption(updatedOption)
      setOption(oriOption)

      const dom = document.getElementById('monthly-trend-bar-chart')
      drawChart(dom)
    }

    onMounted(() => {
      mergeOption(option)
      updateOption()
    })

    watch(
      () => props.resultState.monthly,
      (_) => {
        updateOption()
      }
    )

    const download = (type) => emit('downloadMonth', type)

    const getAllAuthPro = (auth) => store.getters['example/getAllAuthPro'](auth)

    return {
      resize,
      download,
      getAllAuthPro
    }
  }
})
</script>
