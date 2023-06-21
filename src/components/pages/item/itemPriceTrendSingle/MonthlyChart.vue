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
      <div class="chart-title">{{ $t('$price2') }}</div>
      <div id="monthly-trend-bar-chart" :style="{ minHeight: '400px' }"></div>
    </template>
  </ChartFrame>
</template>

<script>
import { defineComponent, onMounted, reactive, watch } from 'vue'

import store from 'src/store/index.js'
import { useChart } from 'src/util/chart'

import ChartFrame from 'src/components/ChartFrame.vue'
import NButton from 'src/components/NButton.vue'

export default defineComponent({
  components: {
    ChartFrame,
    NButton
  },
  emits: ['download'],
  props: {
    isLoading: {
      type: Boolean,
      require: true
    },
    resultState: {
      require: true
    }
  },
  setup(props, { emit }) {
    const state = reactive(props.resultState)
    const { mergeOption, drawChart, getOption, setOption, resize } = useChart({
      type: 'bar',
      id: 'monthly-trend-bar-chart'
    })

    const option = {
      title: {
        text: '',
        left: 'center'
      },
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
        trigger: 'axis'
      },
      yAxis: {
        data: [],
        position: 'left',
        nameLocation: 'middle',
        nameRotate: 90,
        splitLine: {
          show: true
        },
        axisLabel: {
          color: '#000',
          fontStyle: 'normal',
          fontWeight: 'normal',
          fontFamily: 'Helvetica',
          fontSize: 11
        }
      },
      xAxis: {
        labels: {
          step: 1,
          rotation: -45
        }
      },
      series: []
    }

    const updateOption = () => {
      const updatedOption = getOption()

      const salesData = state.monthly
        .map((value) => {
          return {
            date: value.date,
            value: value.sales
          }
        })
        .reverse()
      const series = [
        {
          name: '',
          data: salesData
        }
      ]

      updatedOption.series = series
      const dateArr = state.monthly
        .map((value) => {
          return value.date
        })
        .reverse()
      updatedOption.xAxis.data = dateArr
      const oriOption = getOption()

      mergeOption(updatedOption)
      setOption(oriOption)

      const dom = document.getElementById('monthly-trend-bar-chart')
      drawChart(dom)
    }

    const download = (type) => {
      const params = {
        type,
        isDay: false
      }
      emit('download', params)
    }

    const getAllAuthPro = (auth) => {
      return store.getters['example/getAllAuthPro'](auth)
    }

    watch(state, (_) => {
      updateOption()
    })

    onMounted(() => {
      const oriOption = getOption()
      const xAxis = oriOption.xAxis
      const yAxis = oriOption.yAxis
      oriOption.xAxis = yAxis
      oriOption.yAxis = xAxis
      oriOption.yAxis.splitNumber = 5
      oriOption.xAxis.labels = {
        step: 1,
        rotation: -45
      }
      mergeOption(option)
      updateOption()
    })

    return {
      resize,
      download,
      getAllAuthPro
    }
  }
})
</script>
