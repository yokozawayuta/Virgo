<template>
  <div>
    <ChartFrame :chartId="chartId" @resize="doResize" @download="emitDownload">
      <template #title>
        <div class="title">
          <font-awesome-icon :icon="['fas', 'chart-pie']" class="b-mr-10" />
          {{ $t('$scale_pie4') }}
        </div>
      </template>
      <template #content>
        <div class="b-flex b-space-around q-mt-sm">
          <div
            :class="[
              segmentType === 'category' ||
              (segmentType === 'maker' && searchType === 'market')
                ? 'margin7percent'
                : '',
              'date-div'
            ]"
          >
            {{
              segmentType === 'maker' && searchType === 'market'
                ? (showType === 'sales'
                    ? $t('$trend_tablep2')
                    : $t('$trend_tablep3')) + '(Top20)'
                : ''
            }}{{ $t('$dateRange') }}:{{ date }}
          </div>
          <div class="date-div">
            {{
              segmentType === 'maker' && searchType === 'market'
                ? (showType === 'sales'
                    ? $t('$trend_tablep2')
                    : $t('$trend_tablep3')) + '(Top20)'
                : ''
            }}{{ $t('$compareDateRange') }}:{{ compareDate }}
          </div>
        </div>
        <div
          v-for="item in chartDetailArr"
          :key="item.id"
          class="b-flex b-space-around"
        >
          <div
            v-if="segmentType === 'category' || segmentType === 'maker'"
            class="total2"
          >
            {{ item.title }}
          </div>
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
import { reactive, toRefs, onMounted, ref, computed } from 'vue'

import dayjs from 'dayjs'
import { cloneDeep } from 'lodash'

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

        if (props.segmentType === 'market') {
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

        if (props.segmentType === 'maker' && props.searchType === 'maker') {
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
        if (
          props.segmentType === 'category' ||
          (props.segmentType === 'maker' && props.searchType === 'market')
        ) {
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
      if (props.segmentType === 'market') {
        chartDetailArr.value.push({
          id: ' ',
          list: [],
          compare_id: '1_compare',
          compare_list: []
        })
        const MARKET = ['rakuten', 'yahoo', 'amazon']
        let list = []
        MARKET.forEach((market) => {
          if (props.data?.data?.total_data?.[market]) {
            const item = cloneDeep(props.data?.data?.total_data?.[market])
            item.title = item.title.replace(
              item.title[0],
              item.title[0].toUpperCase()
            )
            list.push(item)
          }
        })
        chartDetailArr.value[0].list = list

        list = []
        MARKET.forEach((market) => {
          if (props.data?.compare_data?.total_data?.[market]) {
            const item = cloneDeep(
              props.data?.compare_data?.total_data?.[market]
            )
            item.title = item.title.replace(
              item.title[0],
              item.title[0].toUpperCase()
            )
            list.push(item)
          }
        })
        chartDetailArr.value[0].compare_list = list
        const tooltip = {
          // trigger: 'axis',
          // confine: true,
          formatter: function (params) {
            const data = `
                      <table>
                        <tbody>
                        <tr><td>${
                          props.showType === 'sales'
                            ? $t('$trend_tablep2')
                            : $t('$trend_tablep3')
                        }  ${$t('$percent')}</td></tr>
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
      if (props.segmentType === 'maker' && props.searchType === 'maker') {
        chartDetailArr.value.push(
          {
            id: ' ',
            list: [],
            compare_id: '1_compare',
            compare_list: [],
            title:
              (props.showType === 'sales'
                ? $t('$trend_tablep2')
                : $t('$trend_tablep3')) + '(TOP20)'
          },
          {
            id: 'total',
            list: [],
            compare_id: 'total_compare',
            compare_list: [],
            title:
              (props.showType === 'sales'
                ? $t('$trend_tablep2')
                : $t('$trend_tablep3')) +
              '(' +
              $t('$all2') +
              ')'
          }
        )
        const MARKET = ['rakuten', 'yahoo', 'amazon']
        let list = []
        MARKET.forEach((market) => {
          if (props.data?.data?.list?.[market]) {
            list.push({ title: market, list: props.data?.data?.list?.[market] })
          }
        })
        chartDetailArr.value[0].list = list

        list = [{ title: '', list: [] }]
        MARKET.forEach((market) => {
          if (props.data?.data?.total_data?.[market]) {
            const item2 = cloneDeep(props.data?.data?.total_data?.[market])
            item2.title = item2.title.replace(
              item2.title[0],
              item2.title[0].toUpperCase()
            )
            list[0].list.push(item2)
          }
        })
        chartDetailArr.value[1].list = list

        list = []
        MARKET.forEach((market) => {
          if (props.data?.compare_data?.list?.[market]) {
            list.push({
              title: market,
              list: props.data?.compare_data?.list?.[market]
            })
          }
        })
        chartDetailArr.value[0].compare_list = list

        list = [{ title: '', list: [] }]
        MARKET.forEach((market) => {
          if (props.data?.compare_data?.total_data?.[market]) {
            const item2 = cloneDeep(
              props.data?.compare_data?.total_data?.[market]
            )
            item2.title = item2.title.replace(
              item2.title[0],
              item2.title[0].toUpperCase()
            )

            list[0].list.push(item2)
          }
        })
        chartDetailArr.value[1].compare_list = list

        const tooltip = {
          formatter: function (params) {
            const data = `
                      <table>
                        <tbody>
                        <tr><td>${
                          props.showType === 'sales'
                            ? $t('$trend_tablep2')
                            : $t('$trend_tablep3')
                        }  ${$t('$percent')}</td></tr>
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

      if (
        props.segmentType === 'category' ||
        (props.segmentType === 'maker' && props.searchType === 'market')
      ) {
        const MARKET = ['rakuten', 'yahoo', 'amazon']

        MARKET.forEach((market) => {
          const item = {
            id: market,
            list: [],

            compare_id: market + '_compare',
            compare_list: [],
            title: market.replace(market[0], market[0].toUpperCase())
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
          compare_list: [],
          title: $t('$all2')
        }

        MARKET.forEach((market) => {
          if (props.data?.data?.total_data?.[market]) {
            const item2 = cloneDeep(props.data?.data?.total_data?.[market])
            item2.title = item2.title.replace(
              item2.title[0],
              item2.title[0].toUpperCase()
            )
            item.list.push(item2)
          }
          if (props.data?.compare_data?.total_data?.[market]) {
            const item2 = cloneDeep(
              props.data?.compare_data?.total_data?.[market]
            )
            item2.title = item2.title.replace(
              item2.title[0],
              item2.title[0].toUpperCase()
            )
            item.compare_list.push(item2)
          }
        })

        chartDetailArr.value.unshift(item)

        const tooltip = {
          // confine: true,
          formatter: function (params) {
            const data = `
                      <table>
                        <tbody>
                        <tr><td>${
                          props.showType === 'sales'
                            ? $t('$trend_tablep2')
                            : $t('$trend_tablep3')
                        } ${$t('$percent')}</td></tr>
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
      chartDetailArr,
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

.date-div {
  font-weight: 600;
  font-size: 16px;
  text-align: center;
}

.chart-div {
  width: 45%;
}
.total2 {
  font-weight: 600;
  font-size: 16px;
  text-align: center;
}
.margin7percent {
  margin-left: 7%;
}
</style>
