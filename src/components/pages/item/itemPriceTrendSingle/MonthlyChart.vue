<template>
  <ChartFrame id="monthly-chart" @resize="resize" @download="download">
    <template #title>
      <font-awesome-icon :icon="['fas', 'chart-bar']" class="b-mr-10" />
      {{ $t('$scale_bar4') }}
    </template>
    <template #btns>
      <div class="q-mr-xs" v-if="!getAllAuthPro('CsvDownloadForbidden')">
        <NButton colorType="white" class="btn" @click.stop="download('xls')">
          <q-icon class="fas fa-download q-mr-xs"></q-icon>
          XLS DL
        </NButton>
      </div>
      <div class="q-mr-md" v-if="!getAllAuthPro('CsvDownloadForbidden')">
        <NButton colorType="white" class="btn" @click.stop="download('csv')">
          <q-icon class="fas fa-download q-mr-xs"></q-icon>
          CSV DL
        </NButton>
      </div>
    </template>
    <template #content>
      <div class="chart-title">
        {{ $t('$monthly') + $t('$trend_tablep2') }}
      </div>
      <div id="monthly-trend-bar-chart" :style="{ minHeight: '400px' }"></div>
    </template>
  </ChartFrame>
</template>

<script>
import { defineComponent, onMounted, reactive, nextTick } from 'vue'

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
        top: '30px',
        left: '100px',
        bottom: '100px',
        containLabel: false
      },
      legend: {
        show: false,
        y: 'bottom'
      },
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'shadow'
        },
        textStyle: {
          color: 'black',
          width: '200px'
        },
        borderWidth: 1,
        backgroundColor: 'rgba(255,255,255,0.8)',
        borderColor: 'rgba(255,255,255,0.8)',
        formatter: (params) => {
          const date = params[0].axisValue
          const html = params.reduce(
            (html, { color, seriesName, data }) =>
              `${html}
                    <tr>
                      <td style="font-size:12px; color:${color}">
                        ${$t('$trend_table4')}:
                      </td>
                      <td style="width:30px;">
                        &nbsp;
                      </td>
                      <td align="right">
                        <span style="font-size:12px;">
                        ${numFormat(data.value)}</span>
                      </td>
                      <td align="left">
                        <span style="font-weight:normal; font-size:8px; color:#666">
                          (${
                            data.value > 0 ? $t('$about') : ''
                          }${formatSalesUnitModify(data.value * 1000)})
                        </span>
                      </td>
                    </tr>`,
            ''
          )
          return `
            <div style="color:black; font-weight:700; font-size: 10px;">
              <div>${date}:</div>
              <table>${html}</table>
            </div>`
        }
      },
      yAxis: {
        minInterval: 1,
        data: [],
        position: 'left',
        name: $t('$monthly') + $t('$trend_tablep2'),
        nameLocation: 'middle',
        nameGap: 0,
        nameTextStyle: {
          padding: [0, 0, 60, 0]
        },
        splitLine: {
          show: true
        },
        axisLabel: {
          color: '#000',
          fontStyle: 'normal',
          fontWeight: 'normal',
          fontFamily: 'Helvetica',
          fontSize: 11,
          formatter: function (value) {
            return formatSalesUnitModify(value * 1000)
          }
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
      nextTick(() => {
        drawChart(dom)
      })
    }

    const download = (type) => {
      emit('downloadMonth', type)
    }

    const getAllAuthPro = (auth) => {
      return store.getters['example/getAllAuthPro'](auth)
    }

    // watch(state, (_) => {
    //   updateOption()
    // })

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

    function formatSalesUnitModify(item, decimals = 0, isAxisUnit = false) {
      if (item >= 95000000) {
        const needDecimal =
          Math.floor((item / 100000000) * 10) % 10 !== 0 ? 1 : 0
        return (
          numFormat(item / 100000000, needDecimal) + $t('$oneHundredMillionYen')
        )
      } else if (item > 9500000) {
        const needDecimal =
          Math.floor((item / 10000000) * 10) % 10 !== 0 ? 1 : 0
        return numFormat(item / 10000000, needDecimal) + $t('$tenMillionYen')
      } else if (item > 950000) {
        const needDecimal = Math.floor((item / 1000000) * 10) % 10 !== 0 ? 1 : 0
        return numFormat(item / 1000000, needDecimal) + $t('$millionYen')
      } else if (item > 95000) {
        const needDecimal = Math.floor((item / 100000) * 10) % 10 !== 0 ? 1 : 0
        return (
          numFormat(item / 100000, needDecimal) + $t('$oneHundredThousandYen')
        )
      } else if (item >= 9500) {
        const needDecimal = Math.floor((item / 10000) * 10) % 10 !== 0 ? 1 : 0
        return numFormat(item / 10000, needDecimal) + $t('$tenThousandYen')
      } else if (item >= 950) {
        const needDecimal = Math.floor((item / 1000) * 10) % 10 !== 0 ? 1 : 0
        return numFormat(item / 1000, needDecimal) + $t('$thousandYen')
      } else if (isAxisUnit) {
        return numFormat(item, decimals) + $t('$yen')
      } else {
        return numFormat(item) + $t('$yen')
      }
    }

    return {
      resize,
      download,
      getAllAuthPro
    }
  }
})
</script>
