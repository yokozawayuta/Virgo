<template>
  <div class="mainBox">
    <div class="frame-title">
      <ConditionFrame icon="fas fa-sliders-h">
        <div class="conditon-header">
          <el-row>
            <el-col :span="4">
              <div class="search-condition">
                <span class="title">{{ $t('$stat_min') }}</span>
                <el-input
                  v-model="priceStart"
                  @input="changePriceMin"
                  :placeholder="$t('$stat_priceStart_placeholder')"
                ></el-input>
                <span class="title">{{ $t('$stat_max') }}</span>
                <el-input
                  v-model="priceEnd"
                  :disabled="priceMaxDisabled"
                  @input="changePriceMax"
                  :placeholder="$t('$stat_priceEnd_placeholder')"
                ></el-input>
              </div>
            </el-col>
            <el-col :span="4">
              <NStatSelect
                :title="$t('$stat_maker_num')"
                size="4"
                v-model="makerNum"
                :dataList="makerList"
                Id="makerListId"
              ></NStatSelect>
            </el-col>
            <el-col :span="4">
              <NStatSelect
                :title="$t('$stat_show_unit')"
                size="2"
                v-model="showType"
                :dataList="showList"
                Id="showListId"
              ></NStatSelect>
            </el-col>
            <el-col :span="4" style="min-width: 160px">
              <NStatSelect
                :title="$t('$stat_cut_way')"
                size="4"
                v-model="cutType"
                :dataList="cutList"
                Id="cutListId"
              ></NStatSelect>
            </el-col>
            <el-col :span="4">
              <NStatSelect
                :title="$t('$stat_cut_num')"
                size="4"
                v-model="differNum"
                :dataList="differList"
                :disabled="differNumDisabled"
                Id="differListId"
              ></NStatSelect>
            </el-col>
            <el-col :span="4">
              <div class="search-condition">
                <span class="title">{{ $t('$stat_money_scope') }}</span>
                <el-input
                  v-model="differPrice"
                  :disabled="differPriceDisabled"
                  @input="changeDifferPrice"
                  :placeholder="$t('$stat_differPrice_placeholder')"
                ></el-input>
                <NStatSelect
                  :title="$t('$stat_statistics_value')"
                  size="2"
                  v-model="otherPrice"
                  :dataList="priceList"
                  Id="priceListId"
                ></NStatSelect>
              </div>
            </el-col>
            <el-col :span="4">
              <NStatSelect
                :title="$t('$stat_other')"
                size="2"
                v-model="otherMaker"
                :dataList="priceList"
                Id="priceListId1"
              ></NStatSelect>
            </el-col>
          </el-row>
          <div class="btn">
            <span @click="reset">{{ $t('$stat_reset') }}</span>
            <span @click="getData('')">{{ $t('$stat_search_data') }}</span>
          </div>
        </div>
      </ConditionFrame>
    </div>
    <ResultFrame>
      <ChartFrame
        :chartId="chartId"
        @resize="resize"
        @download="getData"
        class="n-margin-bottom20"
        :collapse="true"
      >
        <template #title>
          <q-icon
            name="fa fa-fw aj_panel-header-icon-primary fa-th-list"
          ></q-icon>
          {{ $t('$stat_shopPrice') }}
        </template>
        <template #content>
          <!-- <charts :options='lineCompareOption'  height='660px' style='width: 100%;' v-if="!showNoData"></charts> -->
          <div
            id="guer"
            v-if="tableData.length > 0"
            style="height: 700px"
          ></div>
          <div v-else style="height: 700px"></div>
          <!-- <div v-else class="showNoData">{{ $t('$noData') }}</div> -->
        </template>
      </ChartFrame>
      <ChartFrame
        :chartId="chartId"
        @resize="resize"
        @download="getData"
        class="n-margin-bottom20"
        :collapse="true"
      >
        <template #title>
          <q-icon
            name="fa fa-fw aj_panel-header-icon-primary fa-th-list"
          ></q-icon>
          {{ $t('$stat_category_price_table') }}
        </template>
        <template #content>
          <NTable
            show-summary
            border
            :tableName="tableName"
            :tableData="tableData"
            :summary-method="getSummaries"
          ></NTable>
        </template>
      </ChartFrame>
    </ResultFrame>
    <el-dialog
      v-model="showDialog"
      :title="$t('$stat_route_change')"
      width="600px"
      close-on-click-modal="false"
    >
      <div class="router-content">
        <span
          @click="goTo('3')"
          v-if="
            (market === 'rakuten' && getAllAuthEnt('RakutenProduct')) ||
            (market === 'yahoo' && getAllAuthEnt('YahooProduct'))
          "
        >
          {{
            market === 'amazon'
              ? $t('$stat_asinHotItem')
              : $t('$stat_janHotItem')
          }}
        </span>
        <span
          @click="goTo('5')"
          v-if="
            market === 'rakuten'
              ? getAllAuthEnt('RakutenHotItem')
              : market === 'yahoo'
              ? getAllAuthEnt('YahooHotItem')
              : getAllAuthEnt('AmazonHotItem')
          "
        >
          {{ $t('$stat_hotItem') }}
        </span>
        <span
          @click="goTo('4')"
          v-if="
            market === 'rakuten'
              ? getAllAuthEnt('RakutenShopSearch')
              : market === 'yahoo'
              ? getAllAuthEnt('YahooShopSearch')
              : getAllAuthEnt('AmazonShopSearch')
          "
        >
          {{ $t('$stat_hotShop') }}
        </span>
      </div>
    </el-dialog>
  </div>
</template>
<script>
import { nextTick, reactive, toRefs, watch } from 'vue'
import { useRouter } from 'vue-router'

import { ElMessage } from 'element-plus'
import Highcharts from 'highcharts'
import Exporting from 'highcharts/modules/exporting'
import Oldie from 'highcharts/modules/oldie'
import Variwide from 'highcharts/modules/variwide'
import Xrange from 'highcharts/modules/xrange'

import { getDefaultMaxPrice, getPriceDifferData } from 'src/api/stat.js'
import { $t } from 'src/boot/i18n'
import store from 'src/store/index.js'
import { colorArr } from 'src/util/chart'
import { NDownLoad } from 'src/util/download'
import { warnMessageBox } from 'src/util/messagebox'
import { numFormat } from 'src/util/numFormat'

import ChartFrame from 'src/components/ChartFrame'
import ConditionFrame from 'src/components/ConditionFrame'
import NStatSelect from 'src/components/NStatSelect'
import NTable from 'src/components/NTable'
import ResultFrame from 'src/components/ResultFrame'
Xrange(Highcharts)
Exporting(Highcharts)
Oldie(Highcharts)
Variwide(Highcharts)
export default {
  components: { ConditionFrame, ResultFrame, ChartFrame, NTable, NStatSelect },
  name: 'CategoryPrice',
  props: ['condition'],
  setup(prop, { emit }) {
    const route = useRouter()
    const state = reactive({
      market: route.currentRoute.value.query?.Cpage || 'rakuten',
      tableName: [],
      makerName: '',
      minPrice: '',
      maxPrice: '',
      showDialog: false,
      tableData: [],
      priceStart: 0,
      priceEnd: null,
      defaultPrice: '',
      makerNum: 10,
      makerList: [],
      showType: 'sales',
      showList: [
        { value: 'sales', label: $t('$stat_sale') },
        { value: 'num', label: $t('$stat_sale_num') }
      ],
      cutType: '0',
      cutList: [
        { label: $t('$stat_cut_auto_calculate'), value: '0' },
        { label: $t('$stat_cut_auto_max'), value: '1' },
        { label: $t('$stat_cut_auto_num'), value: '2' },
        { label: $t('$stat_cut_money'), value: '3' }
      ],
      differNum: 10,
      differList: [],
      differPrice: '',
      otherPrice: 0,
      priceList: [
        { label: $t('$stat_include'), value: 1 },
        { label: $t('$stat_not_include'), value: 0 }
      ],
      otherMaker: 0,
      priceMaxDisabled: false,
      differNumDisabled: false,
      differPriceDisabled: false
    })
    for (let i = 1; i <= 20; i++) {
      state.makerList.push({ value: i, label: i })
    }
    for (let i = 2; i <= 10; i++) {
      state.differList.push({ value: i, label: i + $t('$stat_cut') })
    }
    function getDefault() {
      getDefaultMaxPrice(formatter()).then((res) => {
        if (res.data.code === 20000) {
          state.defaultPrice = res.data.data.max_price * 1
          state.priceEnd = res.data.data.max_price * 1
          state.differPrice =
            Math.floor(state.priceEnd ? state.priceEnd / 1000 : 0) * 100 > 100
              ? Math.floor(state.priceEnd ? state.priceEnd / 1000 : 0) * 100
              : 100
          getData()
        } else {
          ElMessage.error(res.data.message)
        }
      })
    }
    function getData(downloadType) {
      if (state.priceEnd * 1 > 1000000000) {
        return warnMessageBox($t('$stat_priceEnd_max'), $t('$stat_warn_title'))
      }
      if (state.differPrice <= 0) {
        return warnMessageBox($t('$stat_messageError1'), $t('$stat_warn_title'))
      } else if (state.differPrice % 100 > 0) {
        return warnMessageBox($t('$stat_messageError'), $t('$stat_warn_title'))
      }
      if (state.priceStart * 1 > state.priceEnd * 1) {
        return warnMessageBox(
          $t('$stat_priceEnd_placeholder1'),
          $t('$stat_warn_title')
        )
      }
      if (state.differPrice * 1 >= state.priceEnd * 1 - state.priceStart * 1) {
        return warnMessageBox(
          $t('$stat_differPrice_error'),
          $t('$stat_warn_title')
        )
      }
      if (downloadType) {
        NDownLoad(
          formatter(downloadType),
          '/stat/get-price-differ-data',
          downloadType
        )
      } else {
        getPriceDifferData(formatter()).then((res) => {
          state.tableData = []
          if (res.data.code === 20000) {
            if (res.data.data.list?.length > 0) {
              res.data.data.list.forEach((item) => {
                const obj = {
                  maker_name: item.maker_name,
                  total: 0
                }
                item.data.forEach((items, index) => {
                  obj['data' + index] =
                    state.showType === 'sales' ? items.sales : items.num
                  obj.total +=
                    state.showType === 'sales' ? items.sales * 1 : items.num * 1
                })
                state.tableData.push(obj)
              })
              nextTick(() => {
                getOption(res.data.data.list)
              })
            }
            formatterTableName(res.data.data.list)
          } else {
            ElMessage.error(res.data.message)
          }
        })
      }
    }
    function formatterTableName(data) {
      state.tableName = [
        {
          label:
            state.showType === 'sales'
              ? $t('$stat_maker') +
                '/' +
                $t('$stat_sale') +
                '(' +
                $t('$stat_thousand_money') +
                ')'
              : $t('$stat_maker') +
                '/' +
                $t('$stat_sale_num') +
                '(' +
                $t('$stat_num') +
                ')',
          width: 'auto',
          minWidth: 400,
          prop: 'maker_name'
        }
      ]
      if (data[0]?.data?.length > 0) {
        data[0].data.forEach((item, index) => {
          const str = item.min_price + '-' + item.max_price + $t('$stat_money')
          state.tableName.push({
            label: str,
            fitColumn: false,
            width: str.length * 12,
            prop: 'data' + index,
            render(h, scope) {
              return (
                <div>
                  <span>
                    {numFormat(
                      state.showType === 'sales'
                        ? scope['data' + index] / 1000
                        : scope['data' + index]
                    )}
                  </span>
                </div>
              )
            }
          })
        })
        state.tableName.push({
          label: $t('$stat_amount_to'),
          width: 80,
          fitColumn: true,
          prop: 'total',
          render(h, scope) {
            return (
              <div>
                <span>
                  {numFormat(
                    state.showType === 'sales'
                      ? scope.total / 1000
                      : scope.total
                  )}
                </span>
              </div>
            )
          }
        })
      }
    }
    function reset() {
      state.priceStart = 0
      state.priceEnd = state.defaultPrice
      state.makerNum = 10
      state.showType = 'sales'
      state.cutType = '0'
      state.differNum = 10
      state.differPrice =
        parseInt(state.priceEnd ? numFormat(state.priceEnd / 1000) : 0) * 100
      state.otherPrice = 0
      state.otherMaker = 0
    }
    function formatter(downloadType) {
      const obj = {
        market: state.market === 'amazon' ? 'amazontree' : state.market, // 市场
        cid_path: prop.condition?.cid_path, // 类目id
        date_start: prop.condition?.date_start, // 开始日期
        date_end: prop.condition?.date_end, // 结束日期
        unique_shop_code: prop.condition?.unique_shop_code, // 店铺code
        shop_title: prop.condition?.shop_title, // 店铺code
        maker_title: prop.condition?.maker_title, // maker名称
        age: prop.condition?.age, // 年龄
        gender: prop.condition?.gender, // 性别
        calculation: prop.condition?.calculation, // 算法
        price_start: state.priceStart,
        price_end: state.priceEnd,
        maker_num: state.makerNum,
        show_type: state.showType,
        differ_num: state.differNum,
        differ_price: state.differPrice,
        other_price: state.otherPrice,
        other_maker: state.otherMaker,
        dl_type: downloadType // 下载方式
      }
      return obj
    }
    // 改变最大值
    function watchPriceEnd() {
      if (state.otherPrice * 1 > 0) {
        if (state.priceStart > 0) {
          state.priceEnd =
            (state.priceStart * 1 + (state.differNum - 2) * state.differPrice) *
            1
        } else {
          state.priceEnd =
            (state.priceStart * 1 + (state.differNum - 1) * state.differPrice) *
            1
        }
      } else {
        state.priceEnd =
          (state.priceStart * 1 + state.differNum * state.differPrice * 1) * 1
      }
    }
    // 改变金额
    function watchDifferPrice() {
      if (state.otherPrice * 1 > 0) {
        if (state.priceStart > 0) {
          state.differPrice =
            Math.floor(
              (state.priceEnd - state.priceStart) / (state.differNum - 2) / 100
            ) * 100
        } else {
          state.differPrice =
            Math.floor(
              (state.priceEnd - state.priceStart) / (state.differNum - 1) / 100
            ) * 100
        }
      } else {
        state.differPrice =
          Math.floor(
            (state.priceEnd - state.priceStart) / state.differNum / 100
          ) * 100
      }
    }
    // 改变分割数
    function watchDifferNum() {
      if (state.otherPrice * 1 > 0) {
        if (state.priceStart > 0) {
          state.differNum =
            Math.ceil(
              (state.priceEnd - state.priceStart) / (state.differPrice * 1)
            ) +
              2 >
            10
              ? 10
              : Math.ceil(
                  (state.priceEnd - state.priceStart) / (state.differPrice * 1)
                ) + 2
        } else {
          state.differNum =
            Math.ceil(
              (state.priceEnd - state.priceStart) / (state.differPrice * 1)
            ) +
              1 >
            10
              ? 10
              : Math.ceil(
                  (state.priceEnd - state.priceStart) / (state.differPrice * 1)
                ) + 1
        }
      } else {
        state.differNum =
          Math.ceil(
            (state.priceEnd - state.priceStart) / (state.differPrice * 1)
          ) > 10
            ? 10
            : Math.ceil(
                (state.priceEnd - state.priceStart) / (state.differPrice * 1)
              )
        if (state.differNum < 2) {
          state.differNum = 2
        }
      }
    }
    function changePriceMax() {
      state.priceEnd = state.priceEnd.replace(/\D/g, '')
      if (state.cutType === '2') {
        watchDifferPrice()
      } else if (state.cutType === '3') {
        watchDifferNum()
      }
    }
    // 最小值改变
    function changePriceMin() {
      state.priceStart = state.priceStart.replace(/\D/g, '')
      if (state.cutType === '1') {
        watchPriceEnd()
      } else if (state.cutType === '2') {
        // 分割数指定
        watchDifferPrice()
      } else if (state.cutType === '3') {
        watchDifferNum()
      }
    }
    function changeDifferPrice() {
      state.differPrice = state.differPrice.replace(/\D/g, '')
      if (state.cutType === '1') {
        watchPriceEnd()
      } else if (state.cutType === '3') {
        watchDifferNum()
      }
    }
    watch(
      () => state.cutType,
      (newVal, oldVal) => {
        if (state.cutType === '0') {
          // 不计算
          state.priceMaxDisabled = false
          state.differNumDisabled = false
          state.differPriceDisabled = false
        } else if (state.cutType === '1') {
          // 最大值计算
          state.priceMaxDisabled = true
          state.differNumDisabled = false
          state.differPriceDisabled = false
          watchPriceEnd()
        } else if (state.cutType === '2') {
          // 分割数指定
          state.priceMaxDisabled = false
          state.differNumDisabled = false
          state.differPriceDisabled = true
          watchDifferPrice()
        } else if (state.cutType === '3') {
          // 金额指定
          state.priceMaxDisabled = false
          state.differNumDisabled = true
          state.differPriceDisabled = false
          watchDifferNum()
        }
      }
    )
    function getSummaries(param) {
      const { columns, data } = param
      const sumDic = {}
      columns.forEach((column, index) => {
        // 第 1 列
        if (index === 0) {
          sumDic[column.property] = $t('$stat_amount_to')
          return
        }
        // 其他列默认求和
        const values = data.map((item) => Number(item[column.property]))

        if (!values.every((value) => isNaN(value))) {
          // 可以求和的列
          if (state.showType === 'sales') {
            sumDic[column.property] = numFormat(
              values.reduce((prev, curr) => {
                const value = Number(curr)
                if (!isNaN(value)) {
                  return prev + curr
                } else {
                  return prev
                }
              }, 0) / 1000
            )
          } else {
            sumDic[column.property] = numFormat(
              values.reduce((prev, curr) => {
                const value = Number(curr)
                if (!isNaN(value)) {
                  return prev + curr
                } else {
                  return prev
                }
              }, 0)
            )
          }
        } else {
          // 无法求和的列
          sumDic[column.property] = '——'
        }
      })
      return Object.values(sumDic)
    }
    watch(
      () => state.differNum,
      (newVal, oldVal) => {
        if (state.cutType === '1') {
          // 最大值计算
          watchPriceEnd()
        } else if (state.cutType === '2') {
          // 分割数指定
          watchDifferPrice()
        }
      }
    )
    watch(
      () => state.otherPrice,
      (newVal, oldVal) => {
        if (state.cutType === '1') {
          watchPriceEnd()
        } else if (state.cutType === '2') {
          // 分割数指定
          watchDifferPrice()
        } else if (state.cutType === '3') {
          // 金额指定
          watchDifferNum()
        }
      }
    )
    function getOption(data) {
      let texts = ''
      let total = 0
      const seriesData = []
      const totalArr = []
      data.forEach((item) => {
        total += state.showType === 'sales' ? item.sales * 1 : item.num * 1
        item.data.forEach((items, index) => {
          totalArr[index] =
            (totalArr[index] ? totalArr[index] : 0) +
            (state.showType === 'sales' ? items.sales * 1 : items.num * 1)
        })
      })
      if (total > 100000000) {
        texts =
          state.showType === 'sales'
            ? $t('$stat_item_million_total', {
                value: numFormat(total / 1000000, 2)
              })
            : $t('$stat_item_thousand_total', {
                value: numFormat(total / 1000000, 2)
              })
      } else if (total > 100000) {
        texts =
          state.showType === 'sales'
            ? $t('$stat_item_thousand_total', {
                value: numFormat(total / 1000000, 2)
              })
            : $t('$stat_item_thousand_num', {
                value: numFormat(total / 1000000, 2)
              })
      } else {
        texts =
          state.showType === 'sales'
            ? $t('$stat_item_total', { value: numFormat(total) })
            : $t('$stat_item_num_total', { value: numFormat(total) })
      }

      data.forEach((item, index1) => {
        const mayData = []
        item.data.forEach((items, index) => {
          const price = items.min_price + '-' + items.max_price
          mayData.push([
            price +
              '(' +
              numFormat((totalArr[index] / total) * 100, 2) * 1 +
              '%)',
            totalArr[index] > 0
              ? numFormat(
                  ((state.showType === 'sales'
                    ? items.sales * 1
                    : items.num * 1) /
                    totalArr[index]) *
                    100,
                  2
                ) * 1
              : 0,
            numFormat((totalArr[index] / total) * 100, 2) * 1
          ])
        })
        seriesData.unshift({
          name: item.maker_name,
          data: mayData,
          dataLabels: {
            enabled: true,
            format: '{point.y:.2f}%'
          },
          tooltip: {
            pointFormat:
              "<span style='color:" +
              colorArr[index1] +
              "'><i class='fa fa-fw fa-circle'></i></span>" +
              item.maker_name +
              '： <b>{point.y:.2f}%</b><br>'
          },
          color: colorArr[index1]
        })
      })
      Highcharts.chart('guer', {
        credits: {
          enabled: false
        },
        exporting: {
          enabled: false
        },
        chart: {
          type: 'variwide'
        },
        title: {
          text: texts,
          style: {
            fontWeight: 'bold'
          }
        },
        tooltip: {
          shared: true,
          useHTML: true, // 是否使用HTML编辑提示信息
          headerFormat: '<small>{point.key}</small><table></br>',
          pointFormat:
            '<tr></tr><tr><td style="color: {series.color}">{series.name}: </td>' +
            '<td style="text-align: right"><b>{point.y}</b></td></tr>',
          footerFormat: '</table>',
          valueDecimals: 2 // 数据值保留小数位数
        },
        xAxis: {
          type: 'category',
          labels: {
            rotation: -45
          }
        },
        yAxis: {
          max: 100,
          title: {
            text: 'シェア(%)'
          }
        },
        legend: {
          enabled: true,
          reversed: true
        },
        color: colorArr,
        plotOptions: {
          variwide: {
            stacking: 'normal'
          },
          series: {
            events: {
              click: function (e) {
                const jumpName = e.point.series.name
                const price = e.point.name.split('-')
                price[1] = price[1].split('(')[0]
                openDialog(jumpName, price[0], price[1])
              }
            }
          }
        },
        series: seriesData
      })
    }
    function openDialog(name, price1, price2) {
      state.makerName = name
      state.minPrice = price1
      price2 = price2 * 1
      state.maxPrice = isNaN(price2) ? '' : price2
      state.showDialog = true
    }
    function goTo(type) {
      state.showDialog = false
      emit('changeTab', {
        tab: type,
        maker_title: state.makerName,
        minPrice: state.minPrice,
        maxPrice: state.maxPrice
      })
    }
    function getAllAuthEnt(auth) {
      return store.getters['example/getAllAuthEnt'](auth)
    }
    return {
      ...toRefs(state),
      reset,
      getData,
      changePriceMax,
      changePriceMin,
      changeDifferPrice,
      getSummaries,
      getDefault,
      goTo,
      getAllAuthEnt
    }
  }
}
</script>
<style scoped lang="scss">
.mainBox {
  :deep(.main) {
    width: 100%;
    padding: 0px;
  }
}

:deep(.el-input.is-disabled .el-input__wrapper) {
  background-color: #cecece !important;
}
:deep(.el-input.is-disabled .el-input__inner) {
  -webkit-text-fill-color: black !important;
}
.frame-title {
  :deep(.main) {
    width: calc(100% - 30px);
    margin: 0 15px !important;
  }
  margin-bottom: 30px;
}
.el-col {
  padding: 0 15px;
  font-size: 12px;
}
.search-condition {
  height: 150px;
  text-align: center;
  .title {
    margin: 4px 0;
    color: rgba(0, 0, 0, 0.4);
    font-size: 12px;
    font-weight: 700;
  }
  .select {
    width: 100%;
    height: auto;
    margin-bottom: 10px;
    border: 1px solid #ccc;
    border-radius: 4px;
    color: #555;
    font-size: 14px;
    overflow-y: scroll;
    option {
      padding: 4px 10px;
      color: #666;
      text-shadow: none;
    }
  }
  .select:focus {
    outline: none;
    border-color: #66afe9;
  }
}
.btn {
  display: flex;
  flex-flow: row nowrap;
  align-items: center;
  justify-content: center;
  span {
    display: inline-block;
    height: 45px;
    padding: 10px 16px;
    cursor: pointer;
    font-size: 18px;
    color: black;
    background: #ffffff;
    border-radius: 6px;
  }
  span:first-child {
    border: 1px solid #46b8da;
    margin-right: 20px;
  }
  span:last-child {
    background: #46b8da;
    color: #ffffff;
  }
}
.conditon-header {
  padding: 45px 15px 15px 15px;
}
:deep(.el-dialog__header) {
  height: 47px;
  padding: 8px 8px 8px 16px;
  background: #3346ba;
  margin-right: 0;
  height: 67px;
  line-height: 67px;
  .el-dialog__title {
    color: white;
    font-size: 30px;
  }
  .el-dialog__headerbtn .el-dialog__close {
    color: white;
    font-size: 28px;
  }
}
.router-content {
  display: flex;
  flex-flow: row nowrap;
  color: #fff;
  justify-content: flex-start;
  span {
    cursor: pointer;
    display: inline-block;
    padding: 6px 12px 7px 12px;
    color: #333;
    background-color: #fff;
    border: 1px solid #ccc;
    margin-right: 20px;
    border-radius: 5px;
    height: 35px;
  }
}
</style>
