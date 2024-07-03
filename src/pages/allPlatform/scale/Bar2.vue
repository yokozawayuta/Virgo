<template>
  <div>
    <ChartFrame :chartId="chartId" @resize="doResize">
      <template #title>
        <div class="title">
          <!-- <q-icon name="fas fa-chart-bar"></q-icon> -->
          <font-awesome-icon :icon="['fas', 'chart-bar']" class="b-mr-10" />
          {{ $t('$scale_bar4') }}
        </div>
      </template>
      <template #content>
        <div class="q-pt-sm">
          <div
            :class="[
              segmentType === 'category' ||
              (segmentType === 'maker' && searchType === 'market')
                ? 'margin7percent'
                : '',
              'date-div'
            ]"
          >
            {{ $t('$compareChart') }}
          </div>
        </div>
        <div
          v-for="item in chartDetailArr"
          :key="item.id"
          class="b-flex b-space-around"
        >
          <div
            v-if="
              segmentType === 'category' ||
              (segmentType === 'maker' && searchType === 'market')
            "
            class="total2"
          >
            {{ item.id.replace(item.id[0], item.id[0].toUpperCase()) }}
          </div>

          <!--  targetDate Data -->
          <div class="chart-div">
            <div class="total">
              {{
                showType === 'sales'
                  ? $t('$scale_bar6', {
                      value: formatSalesUnit(item.total)
                    })
                  : $t('$scale_bar7', {
                      value: numFormat(item.total) + $t('$numUnit')
                    })
              }}
            </div>

            <div
              :id="item.id + chartId + 'bar'"
              :style="{
                height: item.style.height + 'px',
                minHeight: '400px'
              }"
            ></div>
          </div>
        </div>
      </template>
      <template #btns>
        <NButton colorType="white" class="btn" @click="switchBar">
          {{ $t('$switchBar2') }}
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
import { reactive, toRefs, onMounted, ref, computed } from 'vue'

import dayjs from 'dayjs'

import { $t } from 'src/boot/i18n'
import { useChart } from 'src/util/chart.js'
import { getRotate } from 'src/util/chartsRotate.js'
import { formatSalesUnit, numFormat } from 'src/util/numFormat.js'

import ChartFrame from 'src/components/ChartFrame'
import NButton from 'src/components/NButton'
export default {
  name: 'Bar',
  components: {
    ChartFrame,
    NButton
  },
  props: {
    data: {},
    segmentType: {},
    showType: {},
    searchType: {}
  },
  emits: ['download'],
  setup(props, { emit }) {
    const state = reactive({
      showNoData: false,
      chartId: 'scale'
    })
    const date = computed(() => {
      if (props.data.data?.date_start) {
        return (
          dayjs(props.data.data?.date_start).format('YYYYMM') +
          '~' +
          dayjs(props.data.data?.date_end).format('YYYYMM')
        )
      } else {
        return ''
      }
    })

    const compareDate = computed(() => {
      if (props.data.compare_data?.date_start) {
        return (
          dayjs(props.data.compare_data?.date_start).format('YYYYMM') +
          '~' +
          dayjs(props.data.compare_data?.date_end).format('YYYYMM')
        )
      } else {
        return ''
      }
    })

    const resizeFuncArr = ref([])
    const chartDetailArr = ref([])

    function draw(
      id,
      list = [],
      compareList = [],
      chartConfig,
      isCompare,
      tooltip
    ) {
      if (list <= 0) {
        return
      }

      const { mergeOption, init, resize, getOption, setOption, getMyChart } =
        useChart({
          type: 'bar',
          id: id + state.chartId + 'bar',
          unitType: props.showType
        })

      resizeFuncArr.value.push(resize)
      const option = {
        tooltip,
        yAxis: { data: [] },
        series: [],
        legend: {}
      }

      function geneData(list, compareList, chartConfig, isCompare) {
        const seriesData = []
        const yAxisData = []

        if (props.segmentType === 'market') {
          let data = []
          list.forEach((item) => {
            data.push({ value: item[props.showType] })

            chartConfig.total = chartConfig.total + item[props.showType] * 1

            yAxisData.push(
              item.title.replace(item.title[0], item.title[0].toUpperCase())
            )
          })
          seriesData.push({
            name: $t('$dateRange'),
            data
          })

          data = []
          compareList.forEach((item) => {
            data.push({ value: item[props.showType] })
            chartConfig.total = chartConfig.total + item[props.showType] * 1
          })
          seriesData.push({
            name: $t('$compareDateRange'),
            data
          })
        }

        if (props.segmentType === 'maker' && props.searchType === 'maker') {
          let yAxisHasGened = false
          list.forEach((series) => {
            const data = []
            series.list.forEach((item) => {
              data.push({ value: item[props.showType] })

              chartConfig.total = chartConfig.total + item[props.showType] * 1

              if (!yAxisHasGened) {
                yAxisData.push(item.title)
              }
            })
            yAxisHasGened = true
            seriesData.push({
              name: series.title,
              data,
              stack: 'maker'
            })
          })

          compareList.forEach((series) => {
            const data = []
            series.list.forEach((item) => {
              data.push({ value: item[props.showType] })
              chartConfig.total = chartConfig.total + item[props.showType] * 1
            })

            seriesData.push({
              name: series.title,
              data,
              stack: 'maker_compare'
            })
          })
        }
        if (
          props.segmentType === 'category' ||
          (props.segmentType === 'maker' && props.searchType === 'market')
        ) {
          let data = []
          list.forEach((item) => {
            data.push({ value: item[props.showType] })
            yAxisData.push(item.title)
          })
          seriesData.push({
            name: $t('$dateRange') + ': ' + date.value,
            data
          })
          data = []
          compareList.forEach((item) => {
            data.push({ value: item[props.showType] })
          })
          seriesData.push({
            name: $t('$compareDateRange') + ': ' + compareDate.value,
            data
          })
        }
        return {
          seriesData,
          yAxisData
        }
      }

      const { seriesData, yAxisData } = geneData(
        list,
        compareList,
        chartConfig,
        isCompare
      )
      option.series = seriesData
      option.yAxis.data = yAxisData

      mergeOption(option)
      let mergedOption = getOption()
      mergedOption.grid.bottom = 40
      const temp = mergedOption.yAxis
      mergedOption.yAxis = mergedOption.xAxis
      mergedOption.xAxis = temp
      delete mergedOption.yAxis.splitNumber
      mergedOption.xAxis.inverse = false
      mergedOption.legend = {
        show: true,
        bottom: '10',
        textStyle: {
          fontSize: 10,
          fontWeight: 'bold'
        }
      }
      mergedOption.series.forEach((series) => {
        series.barMaxWidth = 30
        series.barMinHeight = 0
      })
      setOption(mergedOption)
      init()
      const myChart = getMyChart()
      mergedOption = getOption()
      mergedOption.xAxis.axisLabel.rotate = getRotate(
        mergedOption.xAxis.data,
        myChart
      )
      mergedOption.xAxis.axisLabel.formatter = function (value) {
        if (value.length > 10) {
          return value.slice(0, 10) + '...'
        } else {
          return value
        }
      }
      myChart.setOption(mergedOption)
    }

    function drawCharts() {
      resizeFuncArr.value = []
      chartDetailArr.value = []
      if (props.segmentType === 'market') {
        chartDetailArr.value.push({
          id: ' ',
          total: 0,
          list: [],
          style: {
            height: 400
          },

          compare_total: 0,
          compare_list: []
        })
        const market = ['rakuten', 'yahoo', 'amazon']
        let list = []
        market.forEach((market) => {
          if (props.data?.data?.total_data?.[market]) {
            list.push(props.data?.data?.total_data?.[market])
          }
        })
        chartDetailArr.value[0].list = list

        list = []
        market.forEach((market) => {
          if (props.data?.compare_data?.total_data?.[market]) {
            list.push(props.data?.compare_data?.total_data?.[market])
          }
        })
        chartDetailArr.value[0].compare_list = list

        const tooltip = {
          // confine: true,
          trigger: 'axis',
          formatter: function (params) {
            let data = `<table>
                          <tbody>
                           <tr>
                            <td >${params?.[0]?.name}</td>
                           </tr>
                        `
            params.forEach((series) => {
              data += `
                <tr>
                  <td >${series.marker}${series.seriesName}:</td>
                  <td>
                  ${
                    props.showType === 'sales'
                      ? formatSalesUnit(series.data.value)
                      : numFormat(series.data.value) + $t('$numUnit')
                  }
                  </td>
                </tr>`
            })
            data += `</tbody>
            </table>
                        `
            const html = '<div class="toolTip-table-div">' + data + '</div>'
            return html
          }
        }
        setTimeout(() => {
          chartDetailArr.value.forEach((chart) => {
            draw(chart.id, chart.list, chart.compare_list, chart, 0, tooltip)
          })
        }, 1000)
      }
      if (props.segmentType === 'maker' && props.searchType === 'maker') {
        chartDetailArr.value.push({
          id: ' ',
          total: 0,
          list: [],
          style: {
            height: 400
          },

          compare_total: 0,
          compare_list: []
        })
        const market = ['rakuten', 'yahoo', 'amazon']
        let list = []
        market.forEach((market) => {
          if (props.data?.data?.list?.[market]) {
            list.push({
              title:
                $t('$dateRange') +
                ': ' +
                date.value +
                market.replace(market[0], market[0].toUpperCase()),
              list: props.data?.data?.list?.[market]
            })
          }
        })
        chartDetailArr.value[0].list = list

        list = []
        market.forEach((market) => {
          if (props.data?.compare_data?.list?.[market]) {
            list.push({
              title:
                $t('$compareDateRange') +
                ': ' +
                compareDate.value +
                market.replace(market[0], market[0].toUpperCase()),
              list: props.data?.compare_data?.list?.[market]
            })
          }
        })
        chartDetailArr.value[0].compare_list = list

        const tooltip = {
          // confine: true,
          trigger: 'axis',
          formatter: function (params) {
            let data = `<table>
                          <tbody>
                           <tr>
                            <td >${params?.[0]?.name}</td>
                           </tr>
                        `
            params.forEach((series) => {
              data += `
                <tr>
                  <td >${series.marker}${series.seriesName}</td>
                  <td>
                  ${
                    props.showType === 'sales'
                      ? formatSalesUnit(series.data.value)
                      : numFormat(series.data.value) + $t('$numUnit')
                  }
                  </td>
                </tr>`
            })
            data += `</tbody>
            </table>
                        `
            const html = '<div class="toolTip-table-div">' + data + '</div>'
            return html
          }
        }
        setTimeout(() => {
          chartDetailArr.value.forEach((chart) => {
            draw(chart.id, chart.list, chart.compare_list, chart, 0, tooltip)
          })
        }, 1000)
      }

      if (
        props.segmentType === 'category' ||
        (props.segmentType === 'maker' && props.searchType === 'market')
      ) {
        const market = ['rakuten', 'yahoo', 'amazon']

        market.forEach((market) => {
          const item = {
            id: market,
            total: 0,
            list: [],
            style: {
              height: 400
            },

            compare_total: 0,
            compare_list: []
          }
          if (props.data?.data?.list?.[market]) {
            item.list = props.data?.data?.list?.[market]
            item.total = props.data?.data?.total_data?.[market][props.showType]
          }

          if (props.data?.compare_data?.list?.[market]) {
            item.compare_list = props.data?.compare_data?.list?.[market]
            item.total = item.total +=
              props.data?.compare_data?.total_data?.[market][props.showType]
          }
          if (
            props.data?.data?.list?.[market] ||
            props.data?.compare_data?.list?.[market]
          ) {
            chartDetailArr.value.push(item)
          }
        })

        const tooltip = {
          // confine: true,
          trigger: 'axis',
          formatter: function (params) {
            let data = `<table>
                          <tbody>
                           <tr>
                            <td >${params?.[0]?.name}</td>
                           </tr>
                        `
            params.forEach((series) => {
              data += `
                <tr>
                  <td >${series.marker}${series.seriesName}</td>
                  <td>
                  ${
                    props.showType === 'sales'
                      ? formatSalesUnit(series.data.value)
                      : numFormat(series.data.value) + $t('$numUnit')
                  }
                  </td>
                </tr>`
            })
            data += `</tbody>
            </table>
                        `
            const html = '<div class="toolTip-table-div">' + data + '</div>'
            return html
          }
        }
        setTimeout(() => {
          chartDetailArr.value.forEach((chart) => {
            draw(chart.id, chart.list, chart.compare_list, chart, 0, tooltip)
          })
        }, 1000)
      }
    }

    function emitDownload(type) {
      emit('download', type)
    }
    onMounted(() => {
      drawCharts()
    })

    function doResize() {
      resizeFuncArr.value.forEach((func) => {
        func()
      })
    }

    function switchBar() {
      emit('switchBar')
    }
    return {
      ...toRefs(state),
      doResize,
      formatSalesUnit,
      emitDownload,
      numFormat,
      chartDetailArr,
      switchBar,
      date,
      compareDate
    }
  }
}
</script>
<style scoped lang="scss">
.title {
  align-items: center;
  display: flex;

  .tooltip {
    height: 45px;
    vertical-align: middle;

    :deep(.q-icon) {
      color: white !important;
    }
  }
}

.total {
  font-weight: 600;

  text-align: center;
}
.total2 {
  font-weight: 600;
  font-size: 16px;
  text-align: center;
}
.margin7percent {
  margin-left: 7%;
}
.date-div {
  font-weight: 600;
  font-size: 16px;
  text-align: center;
}

.btn {
  margin-right: 8px;
}
.chart-div {
  width: 90%;
}
</style>
