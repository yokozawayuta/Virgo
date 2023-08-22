<template>
  <div>
    <ChartFrame :chartId="chartId" @resize="resize" @download="emitDownload">
      <template #title>
        <div class="title">
          <font-awesome-icon :icon="['fas', 'chart-bar']" class="b-mr-10" />
          {{ type === 'day' ? $t('$shop_detail_30') : $t('$shop_detail_31') }}
        </div>
      </template>
      <template #content>
        <template v-if="!showNoData">
          <div class="chart-title">{{ $t('$shop_compareShop_9') }}</div>
          <div
            :id="chartId + 'bar1'"
            :style="{ height: height + 'px', minHeight: '400px' }"
          ></div>
          <div
            class="chart-title"
            v-if="
              market !== 'amazon' &&
              (getAllAuthPro('Version20150605') ||
                getAllAuthPro(categorySearchAuth[market]))
            "
          >
            {{ $t('$shop_detail_33') }}
          </div>
          <div
            :id="chartId + 'bar2'"
            :style="{ height: height + 'px', minHeight: '400px' }"
            v-if="
              market !== 'amazon' &&
              (getAllAuthPro('Version20150605') ||
                getAllAuthPro(categorySearchAuth[market]))
            "
          ></div>
        </template>
        <div v-else class="showNoData">{{ $t('$noData') }}</div>
      </template>
    </ChartFrame>
  </div>
</template>
<script>
import { reactive, toRefs, onMounted, nextTick } from 'vue'
import { useRoute } from 'vue-router'

import { $t } from 'src/boot/i18n'
import store from 'src/store/index.js'
import { useChart } from 'src/util/chart.js'
import { numFormat } from 'src/util/numFormat.js'

import ChartFrame from 'src/components/ChartFrame'
export default {
  name: 'Bar',
  components: {
    ChartFrame
  },
  props: {
    data: {},
    type: {} // month day
  },
  emits: ['download', 'jump'],
  setup(props, { emit }) {
    const categorySearchAuth = {
      rakuten: 'CategorySearch',
      yahoo: 'YahooCategorySearch',
      amazon: 'AmazonCategorySearch'
    }
    const route = useRoute()
    const state = reactive({
      showNoData: false,
      chartId: props.type === 'month' ? 'monthBar' : 'dayBar',
      height: 400,
      market: route.query.Cpage || 'rakuten'
    })

    const useObj = useChart({
      type: 'bar',
      id: state.chartId + 'bar1',
      unitType: 'sales'
    })

    const useObj2 = useChart({
      type: 'bar',
      id: state.chartId + 'bar2'
    })

    function geneOption(valueKey) {
      let divideNum = 1
      let title = ''
      if (valueKey === 'sales') {
        divideNum = 1000
        title = $t('$shop_detail_32')
      } else {
        title = $t('$shop_detail_33')
      }
      return {
        tooltip: {
          // trigger: 'axis',
          // confine: true,
          formatter: function (params) {
            let rakutenEventStr = ''
            if (
              params.data.rakuten_event &&
              params.data.rakuten_event.length > 0
            ) {
              rakutenEventStr = `
                          <div style="display:flex"><div>${$t(
                            '$shop_detail_10'
                          )}:</div><div>`
              params.data.rakuten_event.forEach((item) => {
                rakutenEventStr += `<div style="margin-left:30px">${params.data.rakuten_event}</div> `
              })

              rakutenEventStr += '</div></div>'
            }
            const data = `
                        <div>${params.data.date}:</div>
                        <div style="display:flex">
                           <div>${title}:</div>
                           <div style="margin-left:30px">${numFormat(
                             params.data.value / divideNum
                           )}</div>

                        </div>
                        ${rakutenEventStr}
                        `
            const html =
              '<div style="font-size:10px; font-weight: 700; color:#000">' +
              data +
              '</div>'
            return html
          }
        },
        yAxis: { data: [] },
        series: []
      }
    }
    const option = geneOption('sales')
    const option2 = geneOption('hot_item_num')

    function geneData(valueKey) {
      const seriesData = []
      const yAxisData = []
      const list = props.data.list?.[0]?.trend || []
      const data = []

      list.forEach((item) => {
        if (props.type === 'day') {
          data.push({
            value: item[valueKey],
            date: item.date,
            rakuten_event: item.rakuten_event
          })
        } else {
          data.push({ value: item[valueKey], date: item.date })
        }

        yAxisData.push(item.date)
      })
      seriesData.push({
        name: '',
        data,
        itemStyle: {
          normal: {
            color: function (params) {
              return params.data.rakuten_event &&
                params.data.rakuten_event.length > 0
                ? '#ff7113'
                : 'rgb(13, 84, 172)'
            }
          }
        }
      })
      return {
        seriesData,
        yAxisData
      }
    }

    function geneChart(valueKey, useObj, option) {
      const { seriesData, yAxisData } = geneData(valueKey)
      option.series = seriesData
      option.yAxis.data = yAxisData
      useObj.mergeOption(option)
      const oriOption = useObj.getOption()
      const xAxis = oriOption.xAxis
      const yAxis = oriOption.yAxis
      oriOption.xAxis = yAxis
      oriOption.yAxis = xAxis
      oriOption.xAxis.inverse = false
      delete oriOption.yAxis.splitNumber
      oriOption.xAxis.axisLabel.color = function (value) {
        return isWeekend(value) ? '#ff7113' : '#666666'
      }
      oriOption.xAxis.axisLabel.fontSize = 11
      oriOption.series.forEach((item) => {
        item.barMinWidth = 1
      })
      oriOption.yAxis = {
        ...oriOption.yAxis,
        name:
          valueKey === 'sales' ? $t('$asinSalesUnit') : $t('$shop_detail_33'),
        nameRotate: 90,
        nameTextStyle: {
          padding: [0, 0, 40, 0]
        },
        nameLocation: 'middle',
        boundaryGap: false
      }
      oriOption.grid = {
        right: '2%',
        left: 100,
        containLabel: false
      }
      useObj.setOption(oriOption)
      useObj.init()
      const myChart = useObj.getMyChart()
      myChart.on('click', function (params) {
        emit('jump', params.data.date)
      })
    }

    onMounted(() => {
      if (!props.data) {
        state.showNoData = true
      } else {
        state.showNoData = false
        nextTick(() => {
          geneChart('sales', useObj, option)
          if (state.market !== 'amazon') {
            geneChart('hot_item_num', useObj2, option2)
          }
        })
      }
    })

    function resize() {
      if (useObj.getMyChart()) {
        useObj.resize()
      }
      if (useObj2.getMyChart() && state.market !== 'amazon') {
        useObj2.resize()
      }
    }

    function isWeekend(day) {
      if (props.type === 'month') {
        return false
      }
      const date = new Date(day)
      if (date.getDay() % 6 === 0 || date.getDay() % 7 === 7) {
        return true
      } else {
        return false
      }
    }

    function emitDownload(type) {
      emit('download', type)
    }

    function getAllAuthPro(auth) {
      return store.getters['example/getAllAuthPro'](auth)
    }

    return {
      ...toRefs(state),
      resize,
      emitDownload,
      getAllAuthPro,
      categorySearchAuth
    }
  }
}
</script>
