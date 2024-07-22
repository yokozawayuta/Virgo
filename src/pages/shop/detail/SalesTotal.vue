<template>
  <div>
    <ConditionFrame icon="fas fa-sliders-h">
      <el-form class="shop-form" label-position="left" label-width="70px">
        <el-form-item :label="$t('$condition9')">
          <NSelect
            v-model="date"
            :dataList="monthList"
            class="select-Width1"
          ></NSelect>
        </el-form-item>
        <span @click="getData" class="shop-search">{{ $t('$search') }}</span>
      </el-form>
    </ConditionFrame>
    <div class="margin-collapse"></div>
    <ResultFrame>
      <div v-loading2="loading" v-if="!noData">
        <ChartFrame
          :chartId="chartId"
          @resize="resize"
          class="n-margin-bottom20"
          :collapse="true"
        >
          <template #btns>
            <span></span>
          </template>
          <template #title>
            <font-awesome-icon :icon="['fas', 'chart-bar']" class="b-mr-10" />
            {{ $t('$scale_bar4') }}
          </template>
          <template #content>
            <div class="table-content">
              <div
                v-if="!noData"
                id="barId"
                style="height: 500px; padding: 20px"
                :key="'bar' + chartKey"
              ></div>
            </div>
            <div class="margin-collapse"></div>
          </template>
        </ChartFrame>
        <ChartFrame
          :chartId="chartId"
          @resize="resize1"
          class="n-margin-bottom20"
          :collapse="true"
        >
          <template #btns>
            <span></span>
          </template>
          <template #title>
            <font-awesome-icon :icon="['fas', 'chart-pie']" class="b-mr-10" />
            {{ $t('$scale_pie4') }}
          </template>
          <template #content>
            <div class="table-content">
              <p class="pie-title">{{ text }}</p>
              <div
                v-if="!noData"
                id="pieId"
                style="height: 500px; padding: 20px"
                :key="'pie' + chartKey"
              ></div>
            </div>
            <div class="margin-collapse"></div>
          </template>
        </ChartFrame>
      </div>
      <div v-else class="noData">{{ $t('$noData') }}</div>
    </ResultFrame>
  </div>
</template>
<script>
// ショップ分析詳細 => 構造分析
import { reactive, toRefs, onMounted } from 'vue'
import { useRouter } from 'vue-router'

// import * as echarts from 'echarts'
import { ElMessage } from 'element-plus'
import { cloneDeep, debounce } from 'lodash'

import { getSalesTotal } from 'src/api/shop/shop'
import { $t } from 'src/boot/i18n'
import store from 'src/store/index.js'
import { barBaseOption, PieBaseOption, useChart } from 'src/util/chart.js'
import { getMonthsInRange } from 'src/util/date'
import { formatSalesUnit, numFormat } from 'src/util/numFormat.js'

import ChartFrame from 'src/components/ChartFrame'
import ConditionFrame from 'src/components/ConditionFrame'
import ResultFrame from 'src/components/ResultFrame'
import NSelect from 'src/components/form/NSelect.vue'

import { getLocal } from '../list/compare/compare'

//  路由接收参数 platform_shop_code, date
export default {
  components: { ConditionFrame, ResultFrame, ChartFrame, NSelect },
  setup() {
    const route = useRouter()
    const state = reactive({
      market: route.currentRoute.value.query?.Cpage || 'rakuten',
      lineCompareOption: null,
      monthList: [],
      loading: true,
      date: route.currentRoute.value.query.date || '',
      platform_shop_code: route.currentRoute.value.query.platform_shop_code
        ? decodeURIComponent(route.currentRoute.value.query.platform_shop_code)
        : '',
      chartKey: 0,
      text: '',
      noData: false
    })
    const monthRange = getLocal(state.market + 'shop-dateRange').monthRange
    const arr = getMonthsInRange(monthRange.start, monthRange.end)
    arr.forEach((item) => {
      state.monthList.push({ value: item, label: item })
    })
    if (!state.date) {
      state.date = arr[arr.length - 2]
    }
    if (store.getters['item/getSalesTotalTime']) {
      state.date = store.getters['item/getSalesTotalTime']
    }
    const params = reactive({
      market: state.market,
      platform_shop_codes: state.platform_shop_code
        ? [state.platform_shop_code]
        : [],
      date: state.date
    })
    const option = {
      title: {
        text: '',
        left: 'center'
      },
      grid: {
        top: 40,
        left: 40,
        containLabel: true
      },
      tooltip: {
        confine: true,
        formatter: function (params) {
          const data = `
                           <div class="toolTip-title">${params.data.name}</div>
                           <table>
                            <tbody>
                              <tr>
                                <td> ${
                                  numFormat(params.data.value / 1000000, 2) +
                                  $t('$shop_tableName18')
                                } </td>
                                <td>
                                 ${
                                   params.data.price > 0
                                     ? numFormat(params.data.price) +
                                       '(' +
                                       $t('$price2') +
                                       ')'
                                     : ''
                                 }
                                </td>
                              </tr>
                            </tbody>
                           </table>


                        `
          const html = '<div class="toolTip-table-div">' + data + '</div>'
          return html
        }
      },
      series: []
    }
    const option1 = {
      title: {
        text: '',
        left: 'center'
      },
      grid: {
        top: 40
      },
      tooltip: {
        confine: true,
        formatter: function (params) {
          const data = `
                           <div class="toolTip-title">${params.name}:</div>
                            <table>
                            <tbody>
                              <tr>
                                <td> ${
                                  numFormat(params.data.value / 1000000, 2) +
                                  $t('$shop_tableName18')
                                } </td>
                                <td>
                                ${
                                  params.data.price > 0
                                    ? numFormat(params.data.price) +
                                      '(' +
                                      $t('$price2') +
                                      ')'
                                    : ''
                                }
                                </td>
                              </tr>
                              <tr>
                              <td>
                              ${$t('$stat_sale_share') + ':' + params.data.rate}
                              </td>
                              </tr>
                            </tbody>
                           </table>
                        `
          const html = '<div class="toolTip-table-div">' + data + '</div>'
          return html
        }
      },
      series: []
    }
    function geneData(dataList) {
      const seriesData = []
      const list = dataList
      const data = []
      list.forEach((item) => {
        data.unshift({
          value: item.sales_total,
          name: item.item_title,
          item_code: item.item_code,
          rate: item.rate,
          price: item.price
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

      return {
        seriesData
      }
    }
    const getData = debounce(function () {
      params.date = state.date
      store.commit('item/setSalesTotalTime', state.date)
      getTableData()
    }, 500)
    const {
      mergeOption: mergeOption1,
      getOption: getOption1,
      setOption: setOption1,
      init,
      resize: resize1
    } = useChart({
      type: 'pie',
      id: 'pieId'
    })
    const {
      getMyChart,
      mergeOption,
      getOption,
      setOption,
      init: init1,
      resize
    } = useChart({
      type: 'bar',
      id: 'barId'
    })
    function getTableData() {
      state.loading = true
      state.chartKey = Math.random()
      state.noData = false
      getSalesTotal(params)
        .then((res) => {
          if (res.data.code === 20000) {
            if (res.data.data.total_sales <= 0) {
              state.noData = true
              return
            }
            setOption(cloneDeep(barBaseOption))
            setOption1(cloneDeep(PieBaseOption))
            const { seriesData } = geneData(res.data.data.list)
            option.series = cloneDeep(seriesData)
            option.series[0].data.splice(0, 1) // 去掉other
            option1.series = cloneDeep(seriesData)
            option1.series[0].data.reverse()
            if (state.market === 'amazon') {
              option.title.text = $t('$shop_detail_44', {
                value: formatSalesUnit(res.data.data.total_sales, 2)
              })
              state.text = $t('$shop_detail_44', {
                value: formatSalesUnit(res.data.data.total_sales, 2)
              })
            } else {
              option.title.text =
                $t('$shop_tableName17', {
                  value: numFormat(res.data.data.rank_item_num)
                }) +
                ' ' +
                $t('$shop_detail_44', {
                  value: formatSalesUnit(res.data.data.total_sales, 2)
                })
              state.text =
                $t('$shop_tableName17', {
                  value: numFormat(res.data.data.rank_item_num)
                }) +
                ' ' +
                $t('$shop_detail_44', {
                  value: formatSalesUnit(res.data.data.total_sales, 2)
                })
            }
            mergeOption1(option1)
            mergeOption(option)
            const oriOption = getOption()
            const oriOption1 = getOption1()
            const xAxis = oriOption.xAxis
            const yAxis = oriOption.yAxis
            oriOption.xAxis = yAxis
            oriOption.yAxis = xAxis
            oriOption.yAxis.axisLabel = {
              formatter: function (value) {
                let data = formatSalesUnit(value, 2, true)
                data = data.replace('.00', '')
                return data
              }
            }
            const arr = cloneDeep(res.data.data.list)
            arr.splice(arr.length - 1, 1)
            oriOption.xAxis.data = arr.reverse().map((item) => {
              if (item.item_title.length > 11) {
                return item.item_title.slice(0, 11) + '...'
              } else {
                return item.item_title
              }
            })
            oriOption1.series[0].label.normal.formatter = function (params) {
              if (params.name.length > 11) {
                return params.name.slice(0, 11) + '...' + params.data.rate
              } else {
                return params.name + params.data.rate
              }
            }
            oriOption.series[0].barMinWidth = 20
            oriOption.series[0].barWidth = 20
            oriOption.series[0].barMinHeight = 0
            delete oriOption.yAxis.splitNumber
            oriOption.yAxis = {
              ...oriOption.yAxis,
              name: $t('$asinSalesUnit'),
              nameRotate: 90,
              nameLocation: 'middle',
              boundaryGap: false,
              nameTextStyle: {
                padding: [0, 0, 60, 0]
              }
            }
            setOption(oriOption)
            setOption1(oriOption1)
            init()
            init1()
            // oriOption.value = null
            // oriOption1 = null
            const myChart = getMyChart()
            myChart.on('click', function (params) {
              if (params.data.item_code) {
                window.open(
                  `${process.env.BASEURL}/v/shop/itemList?Cpage=${
                    state.market
                  }&platform_shop_code=${encodeURIComponent(
                    state.platform_shop_code
                  )}&item_code=${params.data.item_code}`
                )
              }
            })
          } else {
            ElMessage.error(res.data.message)
          }
        })
        .finally(() => {
          state.loading = false
        })
    }
    onMounted(() => getTableData())
    return {
      ...toRefs(state),
      getData,
      resize,
      resize1
    }
  }
}
</script>
<style lang="scss" scoped>
.pie-title {
  font-family: "Noto Sans";
  font-size: 18px;
  font-weight: bold;
  margin-top: 20px;
  text-align: center;
  width: 100%;
}
</style>
