<template>
  <div class="chart-table">
    <div class="chart-table-title">
      <span>
        <b>{{ $t('$dashboard_report_1') }}</b>
      </span>
      <span>
        {{ $t('$dashboard_dateType') }}:
        <span>
          {{
            data.info.date_type === 'month'
              ? $t('$dashboard_shopCategory_8')
              : $t('$dashboard_shopCategory_9')
          }}
        </span>
      </span>
      <span>
        {{ $t('$dashboard_date') }}:
        <span>{{ data.info.date_range }}</span>
      </span>
      <span>
        {{ $t('$market') }}:
        <span>{{ market.replace(market[0], market[0].toUpperCase()) }}</span>
      </span>
      <span v-if="market">
        {{ $t('$selectAlgorithm') }}:
        {{
          getCalculationName(
            market,
            getDashboardDefaultValue(market, getDashboardDefaultValue(market))
          )
        }}
      </span>
    </div>
    <div class="chart-table-content">
      <div class="table-content">
        <div
          :id="'shopCategoryChart' + reportId"
          style="height: 100%; min-height: 330px"
        ></div>
      </div>
    </div>
  </div>
</template>
<script>
import { reactive, toRefs, onMounted, ref } from 'vue'

import { cloneDeep } from 'lodash'

import { calChartAxis } from '../shopCategory/calChartAxis.js'

import { $t } from '@/boot/i18n'
import {
  getCalculationName,
  getDashboardDefaultValue
} from '@/util/calculation.js'
import { useChart } from '@/util/chart.js'
import { getShare, numFormat, addPercent } from '@/util/index.js'

export default {
  name: 'ShopCategoryChart',
  props: ['data', 'reportId', 'emptyReport'],
  setup(props, { emit }) {
    const state = reactive({
      market: props?.data?.info?.market || 'rakuten'
    })

    const { mergeOption, init, getOption, setOption, getMyChart } = useChart({
      type: 'line',
      id: 'shopCategoryChart' + props.reportId,
      unitType: 'sales'
    })

    const option = {
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'shadow',
          shadowStyle: {
            color: 'rgba(204, 214, 235, 0.25)'
          }
        },
        confine: true,
        backgroundColor: 'rgba(255,255,255,0.8)',
        borderColor: 'rgba(255,255,255,0.8)',
        formatter: function (params) {
          let key1, key2
          if (props.data.info.date_type === 'month') {
            key1 = $t('$dashboard_shopCategory_17')
            key2 = $t('$dashboard_shopCategory_18')
          } else {
            key1 = $t('$dashboard_shopCategory_19')
            key2 = $t('$dashboard_shopCategory_20')
          }
          let categoryObj,
            categoryRow = ''
          if (params.length === 2) {
            categoryObj = params[1]
            categoryRow = ` <tr>
              <td style="color:${categoryObj.color}">${
              categoryObj.seriesName
            }:</td>
              <td class="bold-font">${numFormat(
                categoryObj?.data?.value / 1000
              )}${$t('$dashboard_shopCategory_21')}<td>
            </tr>`
          }

          const mainObj = params[0]

          const html = `
          <div class="toolTip-table-div">
           <div class="toolTip-title">${mainObj.data.date}</div>
            <table>

            <tr>
              <td style="color:${mainObj.color}">${mainObj.seriesName}:</td>
              <td >${numFormat(mainObj.data.value / 1000)}${$t(
            '$dashboard_shopCategory_21'
          )}<td>
            </tr>
         ${categoryRow}
            <tr>
              <td>${key1}: </td>
              <td >${getShare(mainObj.data.share)}<td>
            </tr>
            <tr>
              <td>${key2}: </td>
              <td  style="color:${
                mainObj.data.dod < 0
                  ? '#F47459'
                  : mainObj.data.dod > 0
                  ? '#5cb85c'
                  : 'black'
              }">${
            mainObj.data.dod * 1 === 0
              ? '0%'
              : addPercent(numFormat(mainObj.data.dod * 100, 2))
          }<td>
            </tr>
            <tr>
              <td>${$t('$dashboard_shopCategory_22')}: </td>
              <td  style="color:${
                mainObj.data.yoy < 0
                  ? '#F47459'
                  : mainObj.data.yoy > 0
                  ? '#5cb85c'
                  : 'black'
              }">${
            mainObj.data.yoy * 1 === 0
              ? '0%'
              : addPercent(numFormat(mainObj.data.yoy * 100, 2))
          }<td>
            </tr>
            </table>
            </div>
            `
          return html
        }
      },
      xAxis: { data: [] },
      series: []
    }

    const shopMax = ref(0)
    const categoryMax = ref(0)
    function geneData() {
      const seriesData = []
      const xAxisData = []

      const list = props.data.list

      const shopObj = {
        name: props.data.info.shop_title + $t('$dashboard_shopCategory_23'),
        type: 'bar',
        yAxisIndex: '0',
        data: [],
        itemColor: 'red'
      }
      const categoryObj = {
        name: props.data.info.category_title + $t('$dashboard_shopCategory_23'),
        type: 'line',
        yAxisIndex: '1',
        data: []
      }

      list.forEach((item) => {
        const data = {
          date: item.date,
          share: item.shop_sales_share,
          yoy: item.share_yoy,
          dod: item.share_dod,
          value: item.shop_sales
        }
        if (item.shop_sales * 1 > shopMax.value) {
          shopMax.value = item.shop_sales * 1
        }
        shopObj.data.push(data)
        const data2 = {
          date: item.date,
          share: item.shop_sales_share,
          yoy: item.share_yoy,
          dod: item.share_dod,
          value: item.category_sales
        }
        if (item.category_sales * 1 > categoryMax.value * 1) {
          categoryMax.value = item.category_sales
        }
        categoryObj.data.push(data2)

        xAxisData.push(item.date + '\n' + getShare(item.shop_sales_share))
      })

      seriesData.push(shopObj, categoryObj)

      return {
        seriesData,
        xAxisData
      }
    }

    onMounted(() => {
      const { seriesData, xAxisData } = geneData()
      option.series = seriesData
      option.xAxis.data = xAxisData

      mergeOption(option)
      let mergedOption = getOption()
      const yAxis = mergedOption.yAxis

      mergedOption.yAxis = [cloneDeep(yAxis), cloneDeep(yAxis)]
      mergedOption.xAxis.axisLabel.formatter = (val) => val

      // mergedOption.series[0].itemStyle = {
      //   normal: { color: '#84c4fc' }
      // }
      // mergedOption.series[1].itemStyle = {
      //   normal: { color: '#fca48c' }
      // }
      mergedOption.legend = {
        show: true,
        // y: 'bottom',
        textStyle: {
          fontWeight: 'bold'
        },
        bottom: '16px'
      }
      mergedOption.grid = {
        ...mergedOption.grid,
        left: 120,
        right: 80,
        bottom: 100,
        containLabel: false
      }
      mergedOption.yAxis[0] = {
        ...mergedOption.yAxis[0],
        name: $t('$asinSalesUnit'),
        nameRotate: 90,
        nameLocation: 'middle',
        boundaryGap: true
      }
      setOption(mergedOption)

      init()

      mergedOption = getOption()
      // mergedOption.xAxis.axisLabel.rotate = 0

      const yAxisIntervalConfigArr = calChartAxis(
        shopMax.value,
        categoryMax.value
      )

      mergedOption.yAxis[0].min = 0
      mergedOption.yAxis[0].max = yAxisIntervalConfigArr[0].max
      mergedOption.yAxis[0].interval = yAxisIntervalConfigArr[0].interval
      mergedOption.yAxis[1].min = 0
      mergedOption.yAxis[1].max = yAxisIntervalConfigArr[1].max
      mergedOption.yAxis[1].interval = yAxisIntervalConfigArr[1].interval

      mergedOption.series[1].symbol = (value, params) => {
        if (params.data.dod >= 0) {
          return 'circle'
        } else {
          return 'triangle'
        }
      }
      mergedOption.series[1].symbolSize = 6

      const myChart = getMyChart()
      myChart.setOption(mergedOption)
    })

    function resize() {
      emit('refresh')
    }

    return {
      ...toRefs(state),
      resize,
      getCalculationName,
      getDashboardDefaultValue
    }
  }
}
</script>
