<template>
  <div>
    <ChartFrame :chartId="chartId" @resize="doResize" @download="emitDownload">
      <template #title>
        <div class="title">
          <font-awesome-icon :icon="['fas', 'chart-pie']" class="b-mr-10" />
          円グラフ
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
            <div :id="item.id + chartId + 'pie'" style="height: 400px"></div>
          </div>

          <!--  compareDate Data -->
          <div class="chart-div">
            <div
              :id="item.compare_id + chartId + 'pie'"
              style="height: 400px"
            ></div>
          </div>
        </div>
      </template>
    </ChartFrame>
  </div>
</template>
<script>
import { reactive, toRefs, onMounted, ref } from 'vue'

import { $t } from 'src/boot/i18n'
import { useChart } from 'src/util/chart.js'
import {
  numFormat,
  formatNumUnit,
  formatSalesUnit
} from 'src/util/numFormat.js'

import ChartFrame from 'src/components/ChartFrame'
export default {
  name: 'Pie',
  components: {
    ChartFrame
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

    function draw(id, list = [], tooltip) {
      if (list <= 0) {
        return
      }

      const { mergeOption, init, resize } = useChart({
        type: 'pie',
        id: id + state.chartId + 'pie'
      })

      resizeFuncArr.value.push(resize)
      const option = {
        tooltip,
        series: []
      }

      function geneData(list) {
        const seriesData = []

        if (props.segmentType === 'all_platform') {
          const data = []
          list.forEach((item) => {
            data.push({ value: item[props.showType], name: item.title })
          })
          seriesData.push({
            name: 'NoSense',
            data,
            label: {
              normal: {
                formatter: '{b}:{d}%'
              }
            }
          })
        }

        if (props.segmentType === 'maker') {
          const data = []
          list.forEach((series) => {
            series.list.forEach((item, index) => {
              if (data[index]) {
                data[index].value += item[props.showType]
              } else {
                data[index] = {
                  value: item[props.showType],
                  name: item.title
                }
              }
            })
          })
          seriesData.push({
            name: 'NoSense',
            data,
            label: {
              normal: {
                formatter: '{b}:{d}%'
              }
            }
          })
        }
        if (props.segmentType === 'category') {
          const data = []
          list.forEach((item) => {
            data.push({ value: item[props.showType], name: item.title })
          })
          seriesData.push({
            name: 'NoSense',
            data,
            label: {
              normal: {
                formatter: '{b}:{d}%'
              }
            }
          })
        }
        return {
          seriesData
        }
      }

      const { seriesData } = geneData(list)
      option.series = seriesData
      mergeOption(option)
      init()
    }

    function drawCharts() {
      resizeFuncArr.value = []
      chartDetailArr.value = []
      if (props.segmentType === 'all_platform') {
        chartDetailArr.value.push({
          id: '1',
          list: [],
          compare_id: '1_compare',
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
          // trigger: 'axis',
          // confine: true,
          formatter: function (params) {
            console.log(params)
            const data = `
                      <table>
                        <tbody>
                        <tr><td>${
                          props.showType === 'sales'
                            ? $t('$trend_tablep2')
                            : $t('$trend_tablep3')
                        } 百分比</td></tr>
                         <tr>
                         <td>${params.name}:</td>
                          <td>${params.percent}%</td>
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
            draw(chart.id, chart.list, tooltip)
            draw(chart.compare_id, chart.compare_list, tooltip)
          })
        }, 1000)
      }
      if (props.segmentType === 'maker') {
        chartDetailArr.value.push(
          {
            id: '1',
            list: [],
            compare_id: '1_compare',
            compare_list: []
          },
          {
            id: 'total',
            list: [],
            compare_id: 'total_compare',
            compare_list: []
          }
        )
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
          if (props.data?.data?.total_data?.[market]) {
            list.push({
              title: market,
              list: [props.data?.data?.total_data?.[market]]
            })
          }
        })
        chartDetailArr.value[1].list = list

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

        list = []
        market.forEach((market) => {
          if (props.data?.compare_data?.total_data?.[market]) {
            list.push({
              title: market,
              list: [props.data?.compare_data?.total_data?.[market]]
            })
          }
        })
        chartDetailArr.value[1].compare_list = list

        const tooltip = {
          formatter: function (params) {
            console.log(params)
            const data = `
                      <table>
                        <tbody>
                        <tr><td>${
                          props.showType === 'sales'
                            ? $t('$trend_tablep2')
                            : $t('$trend_tablep3')
                        } 百分比</td></tr>
                         <tr>
                         <td>${params.name}:</td>
                          <td>${params.percent}%</td>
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
            draw(chart.id, chart.list, tooltip)
            draw(chart.compare_id, chart.compare_list, tooltip)
          })
        }, 1000)
      }

      if (props.segmentType === 'category') {
        const market = ['rakuten', 'yahoo', 'amazon']

        market.forEach((market) => {
          const item = {
            id: market,
            list: [],

            compare_id: market + '_compare',
            compare_list: []
          }
          if (props.data?.data?.list?.[market]) {
            item.list = props.data?.data?.list?.[market]
          }

          if (props.data?.compare_data?.list?.[market]) {
            item.compare_list = props.data?.compare_data?.list?.[market]
          }
          if (
            props.data?.data?.list?.[market] ||
            props.data?.compare_data?.list?.[market]
          ) {
            chartDetailArr.value.push(item)
          }
        })

        const item = {
          id: 'total',
          list: [],
          compare_id: 'total_compare',
          compare_list: []
        }

        market.forEach((market) => {
          if (props.data?.data?.total_data?.[market]) {
            item.list.push(props.data?.data?.total_data?.[market])
          }
          if (props.data?.compare_data?.total_data?.[market]) {
            item.compare_list.push(
              props.data?.compare_data?.total_data?.[market]
            )
          }
        })

        chartDetailArr.value.unshift(item)

        const tooltip = {
          // confine: true,
          formatter: function (params) {
            console.log(params)
            const data = `
                      <table>
                        <tbody>
                        <tr><td>${
                          props.showType === 'sales'
                            ? $t('$trend_tablep2')
                            : $t('$trend_tablep3')
                        } 百分比</td></tr>
                         <tr>
                         <td>${params.name}:</td>
                          <td>${params.percent}%</td>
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
            draw(chart.id, chart.list, tooltip)
            draw(chart.compare_id, chart.compare_list, tooltip)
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

.date-div {
  font-weight: 600;
  font-size: 16px;
  text-align: center;
}

.chart-div {
  width: 45%;
}
</style>
