<template>
  <div>
    <ChartFrame
      :chartId="chartId"
      @resize="doResize"
      @download="emitDownload"
      style="height: 100%"
    >
      <template #title>
        <div class="title">
          <font-awesome-icon :icon="['fas', 'th-list']" class="b-mr-10" />

          {{ $t('$trend_index5')
          }}{{
            showType === 'sales' ? $t('$trend_tablep2') : $t('$trend_tablep3')
          }}
        </div>
      </template>
      <template #content>
        <div class="total2">
          {{ $t('$trend_index5')
          }}{{
            showType === 'sales' ? $t('$trend_tablep2') : $t('$trend_tablep3')
          }}
        </div>
        <!--  targetDate Data -->
        <div :id="chartId + 'line'" style="height: 508px"></div>
      </template>

      <template #btns>
        <div></div>
      </template>
    </ChartFrame>
  </div>
</template>
<script>
import { reactive, toRefs, onMounted, ref } from 'vue'

import { $t } from 'src/boot/i18n'
import { useChart } from 'src/util/chart.js'
import { numFormat } from 'src/util/numFormat.js'

import ChartFrame from 'src/components/ChartFrame'
export default {
  name: 'Line1',
  components: {
    ChartFrame
  },
  props: {
    data: {},
    showType: {},
    searchType: {}
  },
  emits: ['download'],
  setup(props, { emit }) {
    const state = reactive({
      showNoData: false,
      chartId: 'scale'
    })

    const doResize = ref(null)
    function draw(id, list = [], tooltip) {
      if (list <= 0) {
        return
      }

      const { mergeOption, init, resize, getOption } = useChart({
        type: 'line',
        id: state.chartId + 'line',
        unitType: props.showType
      })

      doResize.value = resize
      const option = {
        tooltip,
        series: [],
        xAxis: []
      }

      function geneData(list) {
        const seriesData = []
        const xAxis = []
        let xAxisHasGened = false
        list.forEach((item) => {
          const data = []

          item.list.forEach((detail) => {
            if (!xAxisHasGened) {
              xAxis.push(detail.date)
            }
            data.push(detail[props.showType])
          })

          xAxisHasGened = true
          seriesData.push({
            name: item.title,
            data
          })
        })

        return {
          seriesData,
          xAxis
        }
      }

      const { seriesData, xAxis } = geneData(list)
      option.series = seriesData
      option.xAxis.data = xAxis
      option.grid = { bottom: '50px' }
      option.legend = {
        show: true,
        bottom: '10',
        textStyle: {
          fontSize: 10,
          fontWeight: 'bold'
        }
      }
      mergeOption(option)

      const mergedOption = getOption()
      mergedOption.yAxis = {
        ...mergedOption.yAxis,
        name:
          props.showType === 'sales'
            ? $t('$hotShop_table23')
            : $t('$hotShop_table24'),
        position: 'left',
        nameLocation: 'middle',
        nameGap: 80,
        nameRotate: 90,
        boundaryGap: false,
        nameTextStyle: {
          padding: [0, 0, 0, 0]
        }
      }
      mergedOption.grid.containLabel = true
      mergedOption.grid.left = 60
      init()
    }

    function drawCharts() {
      let chart = null
      chart = {
        id: ' ',
        list: []
      }
      if (props.searchType === 'market') {
        const MARKET = ['rakuten', 'yahoo', 'amazon']
        const list = []
        MARKET.forEach((market) => {
          if (props.data.data.market_data[market]) {
            const item = {
              title: market.replace(market[0], market[0].toUpperCase()),
              list: []
            }

            item.list.push({
              date: props.data.compare_data.date,
              [props.showType]:
                props.data.compare_data.market_data[market][props.showType]
            })
            item.list.push({
              date: props.data.data.date,
              [props.showType]:
                props.data.data.market_data[market][props.showType]
            })
            list.push(item)
          }
        })
        chart.list = list
      } else if (props.searchType === 'all') {
        const item = {
          title: $t('$searchType_jan'),
          list: []
        }
        item.list.push({
          date: props.data.compare_data.date,
          [props.showType]: props.data.compare_data.market_data[props.showType]
        })
        item.list.push({
          date: props.data.data.date,
          [props.showType]: props.data.data.market_data[props.showType]
        })

        chart.list = [item]
      }
      const tooltip = {
        trigger: 'axis',
        // confine: true,
        formatter: function (params) {
          let data = `
                        <table>
                          <tbody>
                           <tr>
                        <td >${params[0]?.name}</td>
                      </tr>`
          params.forEach((series) => {
            data += `
                      <tr>
                        <td style="color:${series.color}">${
              series.seriesName
            }:</td>
                        <td>${
                          props.showType === 'sales'
                            ? isNaN(series.value)
                              ? series.value
                              : numFormat(series.value / 1000) + $t('$kunit')
                            : numFormat(series.value) + $t('$numUnit')
                        }</td>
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
        draw(chart.id, chart.list, tooltip)
      }, 1000)
    }

    function emitDownload(type) {
      emit('download', type)
    }
    onMounted(() => {
      drawCharts()
    })

    return {
      ...toRefs(state),
      doResize,
      emitDownload,
      numFormat
    }
  }
}
</script>
<style scoped lang="scss">
.total2 {
  font-weight: 600;
  font-size: 16px;
  text-align: center;
}
:deep(.Frameborder) {
  height: 100%;
  display: flex;
  flex-direction: column;
}
:deep(.main) {
  flex: 1;
}
</style>
