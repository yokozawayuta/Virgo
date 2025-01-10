<template>
  <div class="mainBox" v-show="!loading">
    <ResultFrame>
      <!-- 比較チャート用の el-checkbox を ResultFrame の comparison スロットに渡す -->
      <template #comparison>
        <el-checkbox v-model="showComparisonChart" class="b-margin-right20">
          {{ $t('$stat_comparison') }}
        </el-checkbox>
      </template>

      <div class="chart-container">
        <!-- 比較先のチャート -->
        <ChartFrame
          v-if="showComparisonChart"
          :chartId="Comparison"
          @resize="resize"
          @download="getData2"
          class="n-margin-bottom20 half-width"
          :collapse="true"
        >
          <template #title>
            <font-awesome-icon :icon="['fas', 'chart-bar']" class="b-mr-10" />
            <el-select
              v-model="selectedComparisonOption"
              placeholder=""
              @click.stop
            >
              <el-option
                v-for="comparison in getComparisonOptions()"
                :key="comparison.value"
                :label="comparison.label"
                :value="comparison.value"
              />
            </el-select>
            <el-button @click.stop="handleComparison">
              {{ $t('$stat_comparison_apply') }}
            </el-button>
          </template>
          <template #content>
            <!-- <charts :options='lineCompareOption'  height='660px' style='width: 100%;' v-if="!showNoData"></charts> -->
            <div
              id="guer2"
              v-if="comparisonData.length > 0"
              class="chart-content"
            ></div>
            <div v-else class="chart-content"></div>
            <!-- <div v-else class="showNoData">{{ $t('$noData') }}</div> -->
          </template>
        </ChartFrame>

        <!-- 比較元のチャート -->
        <ChartFrame
          :chartId="Original"
          @resize="resize"
          @download="getData"
          :class="[
            'n-margin-bottom20',
            showComparisonChart ? 'half-width' : 'full-width'
          ]"
          :collapse="true"
        >
          <template #title>
            <font-awesome-icon :icon="['fas', 'chart-bar']" class="b-mr-10" />
            {{ $t('$stat_shopPrice') }}
          </template>
          <template #content>
            <!-- <charts :options='lineCompareOption'  height='660px' style='width: 100%;' v-if="!showNoData"></charts> -->
            <div
              id="guer"
              v-if="tableData.length > 0"
              class="chart-content"
            ></div>
            <div v-else class="chart-content"></div>
            <!-- <div v-else class="showNoData">{{ $t('$noData') }}</div> -->
          </template>
        </ChartFrame>
      </div>

      <ChartFrame
        :chartId="Original"
        @resize="resize"
        @download="getData"
        class="n-margin-bottom20"
        :collapse="true"
      >
        <template #title>
          <font-awesome-icon :icon="['fas', 'th-list']" class="b-mr-10" />
          {{ $t('$stat_category_price_table') }}
        </template>
        <template #content>
          <NTable border :tableName="tableName" :tableData="tableData"></NTable>
        </template>
      </ChartFrame>
    </ResultFrame>
    <el-dialog-v2
      v-model="showDialog"
      :title="$t('$stat_route_change')"
      width="600px"
      close-on-click-modal="false"
      modal-class="nint-dialog"
    >
      <div class="router-content">
        <a
          :href="url3"
          v-if="
            market === 'rakuten' || market === 'yahoo' || market === 'amazon'
          "
        >
          {{
            market === 'amazon'
              ? $t('$stat_asinHotItem')
              : $t('$stat_janHotItem')
          }}
        </a>
        <a :href="url5">
          {{ $t('$stat_hotItem') }}
        </a>
        <a :href="url4">
          {{ $t('$stat_hotShop') }}
        </a>
      </div>
    </el-dialog-v2>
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

import { getPriceDifferData, dlGetPriceDifferData } from '@/api/stat.js'
import { $t } from '@/boot/i18n'
import ChartFrame from '@/components/ChartFrame'
import NTable from '@/components/NTable'
import ResultFrame from '@/components/ResultFrame'
import store from '@/store/index.js'
import { colorArr } from '@/util/chart'
import { numFormat, formatSkuUnit } from '@/util/numFormat'

Xrange(Highcharts)
Exporting(Highcharts)
Oldie(Highcharts)
Variwide(Highcharts)

export default {
  components: { ResultFrame, ChartFrame, NTable },
  name: 'CategoryPrice',
  props: ['condition'],
  setup(prop, { emit }) {
    const route = useRouter()

    const ComparisonOption = {
      YOY: '1',
      RECENT: '2'
    }
    Object.freeze(ComparisonOption);

    function getComparisonOptions() {
      return [
        {
          label: $t('$stat_comparison_option_yoy'),
          value: ComparisonOption.YOY
        },
        {
          label: $t('$stat_comparison_option_recent'),
          value: ComparisonOption.RECENT
        },
      ]
    }

    const state = reactive({
      market: route.currentRoute.value.query?.Cpage || 'rakuten',
      tableName: [],
      loading: true,
      makerName: '',
      brandName: '',
      minPrice: '',
      maxPrice: '',
      showDialog: false,
      tableData: [],
      comparisonData: [],
      url3: '',
      url4: '',
      url5: '',
      showComparisonChart: false, // チェックボックスの状態を管理するプロパティ
      ComparisonOption,
      getComparisonOptions,
      selectedComparisonChart: false,
      selectedComparisonOption: ComparisonOption.YOY, // デフォルトで「前年の同月期間と比較」を選択
    })

    // 「比較する」がチェックされた時の処理
    function handleComparison() {
      state.selectedComparisonChart = true;
      getData2();
    }

    function getComparisonYoyDate(start, end) {
      const parseDate = (dateStr) => {
        const [year, month] = dateStr.split('-').map(Number);
        return { year, month };
      };

      const formatDate = ({ year, month }) => {
        const m = month < 10 ? `0${month}` : `${month}`;
        return `${year}-${m}`;
      };

      const startDate = parseDate(start);
      const endDate = parseDate(end);

      // 開始年月と終了年月を1年前にする
      const beginStart = { year: startDate.year - 1, month: startDate.month };
      const beginEnd = { year: endDate.year - 1, month: endDate.month };

      return {
        date_start: formatDate(beginStart),
        date_end: formatDate(beginEnd)
      };
    }

    function getComparisonRecentDate(start, end) {
      const parseDate = (dateStr) => {
        const [year, month] = dateStr.split('-').map(Number);
        return { year, month };
      };

      const formatDate = ({ year, month }) => {
        const m = month < 10 ? `0${month}` : `${month}`;
        return `${year}-${m}`;
      };

      const addMonths = (year, month, num) => {
        let newYear = year;
        let newMonth = month + num;
        while (newMonth > 12) {
          newMonth -= 12;
          newYear += 1;
        }
        while (newMonth < 1) {
          newMonth += 12;
          newYear -= 1;
        }
        return { year: newYear, month: newMonth };
      };

      const startDate = parseDate(start);
      const endDate = parseDate(end);

      // 月数の計算
      const monthDiff = (endDate.year - startDate.year) * 12 + (endDate.month - startDate.month) + 1;

      // 比較期間の開始月を計算
      const comparisonStart = addMonths(startDate.year, startDate.month, -monthDiff);

      // 比較期間の終了月を計算
      const comparisonEnd = addMonths(comparisonStart.year, comparisonStart.month, monthDiff - 1);

      return {
        date_start: formatDate(comparisonStart),
        date_end: formatDate(comparisonEnd)
      };
    }

    function fetcher(downloadType, parameters) {
      console.log(parameters);
      if (downloadType) {
        dlGetPriceDifferData(parameters, downloadType)
      } else {
        state.loading = true

        let stateName = 'tableData';
        if (state.selectedComparisonChart) {
          stateName = 'comparisonData'
        }

        getPriceDifferData(parameters)
          .then((res) => {
            state[stateName] = []
            if (res.data.code === 20000) {
              if (res.data.data.list?.length > 0) {
                let dataColNum = 0
                res.data.data.list.forEach((item) => {
                  const obj = {
                    maker_name: item.name,
                    total: 0
                  }
                  dataColNum = item.data.length
                  item.data.forEach((items, index) => {
                    obj['data' + index] = items[prop.condition.show_type]
                    obj.total += items[prop.condition.show_type] * 1
                  })
                  state[stateName].push(obj)
                })

                const totalObj = {
                  maker_name: '合計',
                  total: 0
                }

                for (let i = 0; i < dataColNum; i++) {
                  totalObj['data' + i] = 0
                  state[stateName].forEach((item) => {
                    totalObj['data' + i] += item['data' + i] * 1
                  })
                }

                state[stateName].forEach((item) => {
                  totalObj.total += item.total * 1
                })
                state[stateName].push(totalObj)

                nextTick(() => {
                  getOption(res.data.data.list)
                  if (state.selectedComparisonChart) {
                    state.selectedComparisonChart = false;
                  }
                })
              }
              formatterTableName(res.data.data.list)
            } else {
              ElMessage.error(res.data.message)
            }
          })
          .catch(() => {
            nextTick(() => {
              if (state.selectedComparisonChart) {
                state.selectedComparisonChart = false;
                state.comparisonData = [];
              }
            })
          })
          .finally(() => {
            state.loading = false
          })
      }
    }

    function getData(downloadType) {
      console.log('getData() log!');

      console.log(state.showComparisonChart);
      console.log(state.selectedComparisonChart);
      console.log(state.selectedComparisonOption);

      if (downloadType) {
        fetcher(downloadType, formatter(downloadType));
      } else {
        fetcher(downloadType, formatter());
      }

      if (state.showComparisonChart) {
        state.selectedComparisonChart = true;
        getData2()
      }
    }

    function getData2(downloadType) {
      console.log('getData2() log!');

      console.log(state.showComparisonChart);
      console.log(state.selectedComparisonChart);
      console.log(state.selectedComparisonOption);

      let params = formatter();

      if (downloadType) {
        params = formatter(downloadType);
      }

      switch (state.selectedComparisonOption) {
        case state.ComparisonOption.YOY: {
          const comparisonDate = getComparisonYoyDate(
            params.date_start,
            params.date_end,
          );

          params.date_start = comparisonDate.date_start
          params.date_end = comparisonDate.date_end
          break;
        }
        case state.ComparisonOption.RECENT: {
          const comparisonDate = getComparisonRecentDate(
            params.date_start,
            params.date_end,
          );

          params.date_start = comparisonDate.date_start
          params.date_end = comparisonDate.date_end
          break;
        }
      }

      fetcher(downloadType, params);
    }

    function formatterTableName(data) {
      state.tableName = [
        {
          label:
            prop.condition.show_type === 'sales'
            ? (prop.condition.group_type === 'maker'
                ? `${$t('$stat_maker')}/${$t('$stat_sale')}(${$t('$stat_thousand_money')})`
                : `${$t('$stat_brand_name')}/${$t('$stat_sale')}(${$t('$stat_thousand_money')})`)
              : prop.condition.show_type === 's_item_count'
              ? (prop.condition.group_type === 'maker'
                  ? `${$t('$stat_maker')}/${$t('$sku')}(${$t('$sku_unit')})`
                  : `${$t('$stat_brand_name')}/${$t('$sku')}(${$t('$sku_unit')})`)
                : (prop.condition.group_type === 'maker'
                  ? `${$t('$stat_maker')}/${$t('$stat_sale_num')}(${$t('$stat_num')})`
                  : `${$t('$stat_brand_name')}/${$t('$stat_sale_num')}(${$t('$stat_num')})`),
          width: 'auto',
          minWidth: 400,
          prop: 'maker_name',
          fixed: true
        }
      ]
      if (data[0]?.data?.length > 0) {
        data[0].data.forEach((item, index) => {
          const str = item.min_price + '-' + item.max_price + $t('$stat_money')
          state.tableName.push({
            label: str,
            fitColumn: false,
            align: 'right',
            width: str.length * 14,
            prop: 'data' + index,
            render(h, scope) {
              return (
                <div>
                  <span>
                    {numFormat(
                      prop.condition.show_type === 'sales'
                        ? scope['data' + index] / 1000
                        : scope['data' + index]
                    )}
                  </span>
                </div>
              )
            }
          })
        })

        if (prop.condition.show_type !== 's_item_count') {
          state.tableName.push({
            label: $t('$stat_amount_to'),
            width: 80,
            align: 'right',
            fitColumn: true,
            prop: 'total',
            render(h, scope) {
              return (
                <div>
                  <span>
                    {numFormat(
                      prop.condition.show_type === 'sales'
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
    }

    function formatter(downloadType) {
      const obj = {
        market:
          prop.condition.market === 'amazon'
            ? 'amazontree'
            : prop.condition.market, // 市场
        cid_path: prop.condition?.cid_path, // 类目id
        date_start: prop.condition?.date_start, // 开始日期
        date_end: prop.condition?.date_end, // 结束日期
        unique_shop_code: prop.condition?.unique_shop_code, // 店铺code
        shop_title: prop.condition?.shop_title, // 店铺code
        maker_title: prop.condition?.maker_title, // maker名称
        age: prop.condition?.age, // 年龄
        gender: prop.condition?.gender, // 性别
        price_start: prop.condition.priceStart,
        price_end: prop.condition.priceEnd,
        show_num: prop.condition.show_num,
        show_type: prop.condition.show_type,
        differ_num: prop.condition.differ_num,
        differ_price: prop.condition.differ_price,
        other_price: prop.condition.other_price,
        is_include_others: prop.condition.is_include_others,
        group_type: prop.condition.group_type,
        dl_type: downloadType, // 下载方式
        brand_id: prop.condition?.brand_id, // ブランドID
        brand_title: prop.condition?.brand_title // ブランド名
      }
      return obj
    }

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
          if (prop.condition.show_type === 'sales') {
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

    function getOption(data) {
      let texts = ''
      let total = 0
      const seriesData = []
      const totalArr = []
      data.forEach((item) => {
        total += item[prop.condition.show_type] * 1
        item.data.forEach((items, index) => {
          totalArr[index] =
            (totalArr[index] ? totalArr[index] : 0) +
            items[prop.condition.show_type] * 1
        })
      })
      if (total > 100000000) {
        texts =
          prop.condition.show_type === 'sales'
            ? $t('$stat_item_million_total', {
                value: numFormat(total / 1000000, 2)
              })
            : prop.condition.show_type === 's_item_count'
            ? $t('$sku_total', {
                value: formatSkuUnit(total, 2)
              })
            : $t('$stat_item_million_num', {
                value: numFormat(total / 1000000, 2)
              })
      } else if (total > 100000) {
        texts =
          prop.condition.show_type === 'sales'
            ? $t('$stat_item_thousand_total', {
                value: numFormat(total / 1000, 2)
              })
            : prop.condition.show_type === 's_item_count'
            ? $t('$sku_total', {
                value: formatSkuUnit(total, 2)
              })
            : $t('$stat_item_thousand_num', {
                value: numFormat(total / 1000, 2)
              })
      } else {
        texts =
          prop.condition.show_type === 'sales'
            ? $t('$stat_item_total', { value: numFormat(total) })
            : prop.condition.show_type === 's_item_count'
            ? $t('$sku_total', {
                value: formatSkuUnit(total, 2)
              })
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
                  ((items[prop.condition.show_type] * 1) / totalArr[index]) *
                    100,
                  2
                ) * 1
              : 0,
            numFormat((totalArr[index] / total) * 100, 2) * 1
          ])
        })
        seriesData.unshift({
          name: item.name,
          data: mayData,
          dataLabels: {
            enabled: true,
            format: '{point.y:.2f}%'
          },
          tooltip: {
            pointFormat:
              "<tr><td style='color:" +
              colorArr[index1] +
              "'>" +
              item.name +
              '：</td> <td>{point.y:.2f}%</td></tr>'
          },
          color: colorArr[index1]
        })
      })

      // selectedComparisonChart が true の場合のみ guer2 チャートを描画する
      Highcharts.chart(generateHighchartsConfig(state.selectedComparisonChart ? 'guer2' : 'guer', texts, seriesData, colorArr));
    }

    function generateHighchartsConfig(containerId, texts, seriesData, colorArr) {
      return {
        credits: {
          enabled: false
        },
        exporting: {
          enabled: false
        },
        chart: {
          type: 'variwide',
          renderTo: containerId,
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
          borderColor: 'transparent',
          headerFormat:
            '<div class="toolTip-table-div"><div class="toolTip-title">{point.key}</div><table><tbody>',
          footerFormat: '</tbody></table></div>',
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
                if (
                  e.point.series.name !== 'その他メーカー' &&
                  e.point.series.name !== 'その他ブランド'
                ) {
                  if (prop.condition?.group_type === 'brand') {
                    openDialogWithBrand(jumpName, price[0], price[1])
                  } else {
                    openDialogWithMaker(jumpName, price[0], price[1])
                  }
                }
              }
            }
          }
        },
        series: seriesData
      }
    }

    // 比較先のチャートが表示されたとき
    watch(() => state.showComparisonChart, (value) => {
      if (value) {
        state.selectedComparisonChart = true;
        getData2();
      }

      nextTick(() => {
        Highcharts.charts.forEach((chart) => {
          if (chart) {
            chart.reflow() // チャートをリサイズ
          }
        });
      });
      },
    )

    function openDialogWithBrand(name, price1, price2) {
      state.brandName = name
      state.minPrice = price1
      price2 = price2 * 1
      state.maxPrice = isNaN(price2) ? '' : price2
      state.showDialog = true
      state.url3 = `${process.env.BASEURL}/v/statEnt?type=3&Cpage=${
        state.market
      }&brand_title=${encodeURIComponent(state.brandName)}&price_start=${
        state.minPrice
      }&price_end=${state.maxPrice}`
      state.url5 = `${process.env.BASEURL}/v/statEnt?type=5&Cpage=${
        state.market
      }&brand_title=${encodeURIComponent(state.brandName)}&price_start=${
        state.minPrice
      }&price_end=${state.maxPrice}`
      state.url4 = `${process.env.BASEURL}/v/statEnt?type=4&Cpage=${
        state.market
      }&brand_title=${encodeURIComponent(state.brandName)}&price_start=${
        state.minPrice
      }&price_end=${state.maxPrice}`
    }

    function openDialogWithMaker(name, price1, price2) {
      state.makerName = name
      state.minPrice = price1
      price2 = price2 * 1
      state.maxPrice = isNaN(price2) ? '' : price2
      state.showDialog = true
      state.url3 = `${process.env.BASEURL}/v/statEnt?type=3&Cpage=${
        state.market
      }&maker_title=${encodeURIComponent(state.makerName)}&price_start=${
        state.minPrice
      }&price_end=${state.maxPrice}`
      state.url5 = `${process.env.BASEURL}/v/statEnt?type=5&Cpage=${
        state.market
      }&maker_title=${encodeURIComponent(state.makerName)}&price_start=${
        state.minPrice
      }&price_end=${state.maxPrice}`
      state.url4 = `${process.env.BASEURL}/v/statEnt?type=4&Cpage=${
        state.market
      }&maker_title=${encodeURIComponent(state.makerName)}&price_start=${
        state.minPrice
      }&price_end=${state.maxPrice}`
    }

    function goTo(type) {
      state.showDialog = false
      nextTick(() => {
        emit('changeTab', {
          tab: type,
          maker_title: decodeURIComponent(state.makerName),
          brand_title: decodeURIComponent(state.brandName),
          minPrice: state.minPrice,
          maxPrice: state.maxPrice
        })
      })
    }
    function getAllAuth(auth) {
      return store.getters['example/getAllAuth'](auth)
    }

    return {
      ...toRefs(state),
      getData,
      getData2,
      handleComparison,
      getSummaries,
      goTo,
      getAllAuth
    }
  }
}
</script>
<style scoped lang="scss">
.chart-container {
  display: flex;
  gap: 20px; /* チャート間のスペースを設定 */
}

.full-width {
  width: 100%;
}

.half-width {
  width: 50%;
}

.chart-content {
  height: 700px;
}

.mainBox {
  :deep(.main) {
    padding: 0;
    width: 100%;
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
    margin: 0 15px !important;
    width: calc(100% - 30px);
  }

  margin-bottom: 30px;
}

.el-col {
  font-size: 12px;
  padding: 0 15px;
}

.search-condition {
  height: 150px;
  text-align: center;

  .title {
    color: rgb(0 0 0 / 40%);
    font-size: 12px;
    font-weight: 700;
    margin: 4px 0;
  }

  .select {
    border: 1px solid #ccc;
    border-radius: 4px;
    color: #555;
    font-size: 14px;
    height: auto;
    margin-bottom: 10px;
    overflow-y: scroll;
    width: 100%;

    option {
      color: #666;
      padding: 4px 10px;
      text-shadow: none;
    }
  }

  .select:focus {
    border-color: #66afe9;
    outline: none;
  }
}

.btn {
  align-items: center;
  display: flex;
  flex-flow: row nowrap;
  justify-content: center;

  span {
    background: #fff;
    border-radius: 6px;
    color: black;
    cursor: pointer;
    display: inline-block;
    font-size: 18px;
    height: 45px;
    padding: 10px 16px;
  }

  span:first-child {
    border: 1px solid #46b8da;
    margin-right: 20px;
  }

  span:last-child {
    background: #46b8da;
    color: #fff;
  }
}

.conditon-header {
  padding: 45px 15px 15px;
}

.router-content {
  color: #fff;
  display: flex;
  flex-flow: row nowrap;
  justify-content: flex-start;

  a {
    background-color: #fff;
    border: 1px solid #ccc;
    border-radius: 5px;
    color: #333;
    cursor: pointer;
    display: inline-block;
    height: 35px;
    margin-right: 20px;
    padding: 6px 12px 7px;
  }
}

// maybe global style
.highcharts-point-hover {
  cursor: pointer;
}
</style>
