<template>
  <div>
    <ChartFrame
      :chartId="chartId"
      @resize="mResize"
      @download="emitDownload"
      :collapse="true"
    >
      <template #title>
        <div class="title">
          <font-awesome-icon :icon="['fas', 'chart-line']" class="b-mr-10" />
          {{ $t('$shop_compareShop_16') }}
        </div>
      </template>
      <template #content>
        <template v-if="!showNoData">
          <div class="chart-title">
            {{
              type === 'day'
                ? $t('$shop_compareShop_18')
                : $t('$shop_compareShop_19')
            }}
            {{ $t('$shop_compareShop_9') }}
          </div>
          <div
            :id="chartId + 'line'"
            :style="{ height: height + 'px', minHeight: '400px' }"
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
import { useChart } from 'src/util/chart.js'
import { numFormat } from 'src/util/numFormat.js'

import ChartFrame from 'src/components/ChartFrame'

import { symbolList } from 'src/pages/stat/component/lineSymbol.js'
export default {
  name: 'LineChart',
  components: {
    ChartFrame
  },
  props: {
    data: {},
    type: {} // month day
  },
  emits: ['download'],
  setup(props, { emit }) {
    const route = useRoute()
    const state = reactive({
      showNoData: false,
      chartId: props.type === 'month' ? 'month' : 'day',
      height: 400,
      market: route.query.Cpage || 'rakuten'
    })

    const { mergeOption, init, resize, getOption, setOption, getMyChart } =
      useChart({
        type: 'line',
        id: state.chartId + 'line',
        unitType: 'sales'
      })

    const option = {
      tooltip: {
        trigger: 'axis',
        // confine: true,
        formatter: function (params) {
          const date = params[0].axisValue
          let html = ''
          params.forEach((item) => {
            html += `<tr>
                     <td style="color:${item.color}">${item.seriesName}</td>
                         <td align="right">${numFormat(item.data / 1000)}</td>
                      </tr>`
          })
          html =
            `<table><tr><td class="toolTip-title">${date}:</td><td>${$t(
              '$dashboard_grow_title22'
            )}</td><tr>` +
            html +
            '</table>'
          html = `<div class="toolTip-table-div">${html}</div>`
          return html
        }
      },
      xAxis: { data: [] },
      series: []
    }

    function geneData() {
      const seriesData = []
      const xAxisData = []
      const list = props.data.list
      let xAxisHasGened = false
      list.forEach((item, index) => {
        const data = []
        item.trend.forEach((item2) => {
          data.push(item2.sales)
          if (!xAxisHasGened) {
            xAxisData.push(item2.date)
          }
        })

        xAxisHasGened = true
        seriesData.push({
          name: item.shop_title,
          data,
          itemColor: 'red',
          ...symbolList[index % 5]
        })
      })

      return {
        seriesData,
        xAxisData
      }
    }

    function geneChart() {
      const { seriesData, xAxisData } = geneData()
      option.series = seriesData
      option.xAxis.data = xAxisData
      mergeOption(option)

      const mergedOption = getOption()

      // mergedOption.series[option.series.length - 1].itemStyle = {
      //   normal: { color: '#7cb5ec80' }
      // }
      mergedOption.legend = {
        show: true,
        bottom: 10
      }
      mergedOption.grid.bottom = '100px'
      mergedOption.grid.left = 110
      mergedOption.grid.containLabel = false
      mergedOption.yAxis = {
        ...mergedOption.yAxis,
        name: $t('$asinSalesUnit'),
        nameRotate: 90,
        nameLocation: 'middle',
        boundaryGap: false
      }
      setOption(mergedOption)
      init()
      // console.log(getMyChart()._dom.children[0].children[0].children[1].children[0].getBoundingClientRect().width)
    }

    onMounted(() => {
      if (!props.data) {
        state.showNoData = true
      } else {
        state.showNoData = false
        nextTick(() => {
          geneChart()
        })
      }
    })

    function emitDownload(type) {
      emit('download', type)
    }

    function mResize() {
      if (getMyChart()) {
        resize()
      }
    }
    return {
      ...toRefs(state),
      mResize,
      emitDownload
    }
  }
}
</script>
