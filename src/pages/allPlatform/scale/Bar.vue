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
        <div class="b-flex b-space-around q-mt-sm">
          <div class="date-div">
            期間：{{ data.data.date.date_start }} ~
            {{ data.data.date.date_end }}
          </div>
          <div class="date-div">
            比較期間：{{ data.compare_data.date.date_start }} ~
            {{ data.compare_data.date.date_end }}
          </div>
        </div>
        <div
          v-for="item in chartDetailArr"
          :key="item.id"
          class="b-flex b-space-around"
        >
          <!--  targetDate Data -->
          <div class="chart-div">
            <div class="total">
              {{
                showType === 'sales'
                  ? $t('$scale_bar6', {
                      value: formatSalesUnit(item.total, 2)
                    })
                  : $t('$scale_bar5', {
                      value: numFormat(item.total)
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

          <!--  compareDate Data -->
          <div class="chart-div">
            <div class="total">
              {{
                showType === 'sales'
                  ? $t('$scale_bar6', {
                      value: formatSalesUnit(item.compare_total, 2)
                    })
                  : $t('$scale_bar5', {
                      value: numFormat(item.compare_total)
                    })
              }}
            </div>

            <div
              :id="item.compare_id + chartId + 'bar'"
              :style="{
                height: item.compare_style.height + 'px',
                minHeight: '400px'
              }"
            ></div>
          </div>
        </div>
      </template>
      <template #btns>
        <NButton colorType="white" class="btn" @click="changeBar">
          <q-icon class="fas fa-download q-mr-xs"></q-icon>
          合せて表示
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
import { reactive, toRefs, onMounted, ref } from 'vue'

import { $t } from 'src/boot/i18n'
import { useChart } from 'src/util/chart.js'
import {
  formatNumUnit,
  formatSalesUnit,
  numFormat
} from 'src/util/numFormat.js'

import ChartFrame from 'src/components/ChartFrame'
import NButton from 'src/components/NButton'
export default {
  name: 'Bar',
  components: {
    ChartFrame,
    NButton
  },
  props: {
    data: {
      default: {
        data: {
          date: {
            date_start: '2021-02-11',
            date_end: '2023-02-11'
          },
          list: {
            rakuten: [
              {
                title: 'その他住宅設備家電',
                sales: 1111,
                share: 0.757
              },
              {
                title: 'その他住宅設備家電3',
                sales: 2222,
                share: 0.757
              }
            ],
            yahoo: [
              {
                title: 'その他住宅設備家電',
                sales: 3333,
                share: 0.757
              },
              {
                title: 'その他住宅設備家電3',
                sales: 4444,
                share: 0.0017
              }
            ]
          },
          total_data: {
            rakuten: {
              title: 'rakuten',
              sales: 5555,
              num: 1214412,
              share: 0.757
            },
            yahoo: {
              title: 'yahoo',
              sales: 6666,
              num: 12144333312,
              share: 0.0757
            }
          }
        },
        compare_data: {
          date: {
            date_start: '2021-02-11',
            date_end: '2023-02-11'
          },
          list: {
            rakuten: [
              {
                title: 'その他住宅設備家電',
                sales: 11111,
                share: 0.757
              },
              {
                title: 'その他住宅設備家電3',
                sales: 22222,
                share: 0.757
              }
            ],
            yahoo: [
              {
                title: 'その他住宅設備家電',
                sales: 33333,
                share: 0.757
              },
              {
                title: 'その他住宅設備家電3',
                sales: 44444,
                share: 0.0017
              }
            ]
          },
          total_data: {
            rakuten: {
              title: 'rakuten',
              sales: 55555,
              num: 1214412,
              share: 0.1757
            },
            yahoo: {
              title: 'yahoo',
              sales: 66666,
              num: 1214412,
              share: 0.6577
            }
          }
        }
      }
    },
    segmentType: {},
    showType: {},
    groupType: {}
  },
  emits: ['download'],
  setup(props, { emit }) {
    const state = reactive({
      showNoData: false,
      chartId: 'scale'
    })

    const resizeFuncArr = ref([])
    const chartDetailArr = ref([])

    function draw(id, list = [], chartConfig, isCompare, tooltip) {
      if (list <= 0) {
        return
      }

      const { mergeOption, init, resize, getOption, setOption } = useChart({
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

      function geneData(list, chartConfig, isCompare) {
        const seriesData = []
        const yAxisData = []

        if (props.segmentType === 'all_platform') {
          const data = []
          list.forEach((item) => {
            data.push({ value: item[props.showType], info: item.info })
            if (!isCompare) {
              chartConfig.total = chartConfig.total + item[props.showType] * 1
            } else {
              chartConfig.compare_total =
                chartConfig.compare_total + item[props.showType] * 1
            }
            yAxisData.push(item.title)
          })
          seriesData.push({
            name:
              props.showType === 'sales'
                ? $t('$trend_tablep2')
                : $t('$trend_tablep3'),
            data
          })
          if (!isCompare) {
            chartConfig.style.height = list.length * 25
          } else {
            chartConfig.compare_style.height = list.length * 25
          }
        }

        if (props.segmentType === 'maker') {
          let yAxisHasGened = false
          list.forEach((series) => {
            const data = []
            series.list.forEach((item) => {
              data.push({ value: item[props.showType], info: item.info })

              if (!isCompare) {
                chartConfig.total = chartConfig.total + item[props.showType] * 1
              } else {
                chartConfig.compare_total =
                  chartConfig.compare_total + item[props.showType] * 1
              }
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
            console.log(seriesData)
            if (!isCompare) {
              chartConfig.style.height = series.list.length * 25
            } else {
              chartConfig.compare_style.height = series.list.length * 25
            }
          })
        }
        if (props.segmentType === 'category') {
          const data = []
          list.forEach((item) => {
            data.push({ value: item[props.showType], info: item.info })
            yAxisData.push(item.title)
          })
          seriesData.push({
            name:
              props.showType === 'sales'
                ? $t('$trend_tablep2')
                : $t('$trend_tablep3'),
            data
          })
          if (!isCompare) {
            chartConfig.style.height = list.length * 25
          } else {
            chartConfig.compare_style.height = list.length * 25
          }
        }
        return {
          seriesData,
          yAxisData
        }
      }

      const { seriesData, yAxisData } = geneData(list, chartConfig, isCompare)
      option.series = seriesData
      option.yAxis.data = yAxisData

      mergeOption(option)
      const mergedOption = getOption()
      mergedOption.grid.bottom = 40
      mergedOption.legend = {
        show: true,
        bottom: '10',
        textStyle: {
          fontSize: 10,
          fontWeight: 'bold'
        }
      }
      setOption(mergedOption)
      init()
    }

    function drawCharts() {
      resizeFuncArr.value = []
      chartDetailArr.value = []
      if (props.segmentType === 'all_platform') {
        chartDetailArr.value.push({
          id: '1',
          total: 0,
          list: [],
          style: {
            height: 400
          },
          compare_id: '1_compare',
          compare_total: 0,
          compare_list: [],
          compare_style: {
            height: 400
          }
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
          formatter: function (params) {
            const data = `<table>
                          <tbody>
                            <tr>
                              <td style="color:${params.color}">${
              params.marker
            }${params.name}</td>
                            </tr>
                            <tr>
                            <td>
                              ${
                                props.showType === 'sales'
                                  ? $t('$trend_tablep2')
                                  : $t('$trend_tablep3')
                              }${
              props.showType === 'sales'
                ? formatSalesUnit(params.data.value, 2)
                : formatNumUnit(params.data.value, 2)
            }
                              </td>
                            </tr>
                        </tbody>
                        </table>

                        `
            const html = '<div class="toolTip-table-div">' + data + '</div>'
            return html
          }
        }
        setTimeout(() => {
          chartDetailArr.value.forEach((chart) => {
            draw(chart.id, chart.list, chart, 0, tooltip)
            draw(chart.compare_id, chart.compare_list, chart, 1, tooltip)
          })
        }, 1000)
      }
      if (props.segmentType === 'maker') {
        chartDetailArr.value.push({
          id: '1',
          total: 0,
          list: [],
          style: {
            height: 400
          },
          compare_id: '1_compare',
          compare_total: 0,
          compare_list: [],
          compare_style: {
            height: 400
          }
        })
        const market = ['rakuten', 'yahoo', 'amazon']
        let list = []
        market.forEach((market) => {
          if (props.data?.data?.list?.[market]) {
            list.push({ title: market, list: props.data?.data?.list?.[market] })
          }
        })
        chartDetailArr.value[0].list = list

        list = []
        market.forEach((market) => {
          if (props.data?.compare_data?.list?.[market]) {
            list.push({
              title: market,
              list: props.data?.compare_data?.list?.[market]
            })
          }
        })
        chartDetailArr.value[0].compare_list = list

        const tooltip = {
          // confine: true,
          trigger: 'axis',
          formatter: function (params) {
            console.log(params)
            let total = 0
            let data = `<table>
                          <tbody>
                           <tr>
                            <td >${params?.[0]?.name}</td>
                           </tr>
                        `
            params.forEach((series) => {
              total += series.data.value
              data += `
                <tr>
                  <td style="color:${series.color}">${series.marker}${
                series.seriesName
              }</td>
                  <td>
                  ${
                    props.showType === 'sales'
                      ? formatSalesUnit(series.data.value, 2)
                      : formatNumUnit(series.data.value, 2)
                  }
                  </td>
                </tr>`
            })
            data += `<tr>
                        <td>合计</td>
                        <td>${
                          props.showType === 'sales'
                            ? formatSalesUnit(total, 2)
                            : formatNumUnit(total, 2)
                        }
                        </td>
                    </tr>
                 </tbody>
            </table>
                        `
            const html = '<div class="toolTip-table-div">' + data + '</div>'
            return html
          }
        }
        setTimeout(() => {
          chartDetailArr.value.forEach((chart) => {
            draw(chart.id, chart.list, chart, 0, tooltip)
            draw(chart.compare_id, chart.compare_list, chart, 1, tooltip)
          })
        }, 1000)
      }

      if (props.segmentType === 'category') {
        const market = ['rakuten', 'yahoo', 'amazon']

        market.forEach((market) => {
          const item = {
            id: market,
            total: 0,
            list: [],
            style: {
              height: 400
            },
            compare_id: market + '_compare',
            compare_total: 0,
            compare_list: [],
            compare_style: {
              height: 400
            }
          }
          if (props.data?.data?.list?.[market]) {
            item.list = props.data?.data?.list?.[market]
            item.total = props.data?.data?.total_data?.[market][props.showType]
          }

          if (props.data?.compare_data?.list?.[market]) {
            item.compare_list = props.data?.compare_data?.list?.[market]
            item.compare_total =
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
          formatter: function (params) {
            console.log(params)
            const data = `<table>
                          <tbody>
                            <tr>
                              <td style="color:${params.color}">${
              params.marker
            }${params.name}</td>
                            </tr>
                            <tr>
                            <td>
                              ${
                                props.showType === 'sales'
                                  ? $t('$trend_tablep2')
                                  : $t('$trend_tablep3')
                              }${
              props.showType === 'sales'
                ? formatSalesUnit(params.data.value, 2)
                : formatNumUnit(params.data.value, 2)
            }
                              </td>
                            </tr>
                        </tbody>
                        </table>

                        `
            const html = '<div class="toolTip-table-div">' + data + '</div>'
            return html
          }
        }
        setTimeout(() => {
          chartDetailArr.value.forEach((chart) => {
            draw(chart.id, chart.list, chart, 0, tooltip)
            draw(chart.compare_id, chart.compare_list, chart, 1, tooltip)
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
    return {
      ...toRefs(state),
      doResize,
      formatSalesUnit,
      formatNumUnit,
      emitDownload,
      numFormat,
      chartDetailArr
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
.date-div {
  font-weight: 600;
  font-size: 16px;
  text-align: center;
}

.btn {
  margin-right: 8px;
}
.chart-div {
  width: 45%;
}
</style>
