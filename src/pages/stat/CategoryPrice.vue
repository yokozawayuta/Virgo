<template>
  <div id="category-price" class="mainBox" v-show="!loading">
    <ResultFrame>
      <ComparisonChartsCommonLayout :showComparisonChart="isComparisonActive">
        <template #comparison-chart>
          <!-- 過去期間のチャート -->
          <ChartFrame
            :chartId="Comparison"
            @resize="resize"
            @download="getComparisonData"
            class="n-margin-bottom20"
            :collapse="true"
            :isTitleSmall="isComparisonActive"
          >
            <template #title>
              <font-awesome-icon
                :icon="['fas', 'chart-bar']"
                :class="{
                  'b-mr-5': isComparisonActive,
                  'b-mr-10': !isComparisonActive
                }"
              />
              {{ $t('$stat_shopPrice') }}
              <el-select
                v-model="selectedComparisonOption"
                placeholder=""
                @click.stop
                class="chart-select-menu-margin"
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
                :id="Charts.comparison"
                v-if="comparisonData.length > 0"
                class="chart-content"
              ></div>
              <div v-else class="showNoData">{{ $t('$noData') }}</div>
            </template>
          </ChartFrame>
        </template>

        <template #main-chart>
          <!-- 指定期間のチャート -->
          <ChartFrame
            :chartId="Original"
            @resize="resize"
            @download="getData"
            :class="['n-margin-bottom20']"
            :collapse="true"
            :isTitleSmall="isComparisonActive"
          >
            <template #title>
              <div class="title">
                <font-awesome-icon
                  :icon="['fas', 'chart-bar']"
                  :class="{
                    'b-mr-5': isComparisonActive,
                    'b-mr-10': !isComparisonActive
                  }"
                />
                {{ $t('$stat_shopPrice') }}
              </div>
            </template>
            <template #content>
              <!-- <charts :options='lineCompareOption'  height='660px' style='width: 100%;' v-if="!showNoData"></charts> -->
              <div
                :id="Charts.original"
                v-if="tableData.length > 0"
                class="chart-content"
              ></div>
              <div v-else class="chart-content"></div>
              <!-- <div v-else class="showNoData">{{ $t('$noData') }}</div> -->
            </template>
          </ChartFrame>
        </template>
      </ComparisonChartsCommonLayout>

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

import { StatType } from './statType'

import { getPriceDifferData, dlGetPriceDifferData } from '@/api/stat.js'
import { $t } from '@/boot/i18n'
import ChartFrame from '@/components/ChartFrame'
import ComparisonChartsCommonLayout from '@/components/ComparisonChartsCommonLayout'
import NTable from '@/components/NTable'
import ResultFrame from '@/components/ResultFrame'
import store from '@/store/index.js'
import { colorArr } from '@/util/chart'
import { getYoyDate, getRecentDate } from '@/util/date'
import { numFormat, formatSkuUnit } from '@/util/numFormat'

Xrange(Highcharts)
Exporting(Highcharts)
Oldie(Highcharts)
Variwide(Highcharts)

export default {
  components: { ResultFrame, ChartFrame, NTable, ComparisonChartsCommonLayout },
  name: 'CategoryPrice',
  props: ['condition'],
  setup(prop, { emit }) {
    const route = useRouter()

    const Charts = {
      original: 'guer',
      comparison: 'guer2'
    }
    Object.freeze(Charts)

    const ComparisonOption = {
      YOY: '1',
      RECENT: '2'
    }
    Object.freeze(ComparisonOption)

    function getComparisonOptions() {
      return [
        {
          label: $t('$stat_comparison_option_yoy'),
          value: ComparisonOption.YOY
        },
        {
          label: $t('$stat_comparison_option_recent'),
          value: ComparisonOption.RECENT
        }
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
      Charts,
      ComparisonOption,
      getComparisonOptions,
      comparisonDates: {
        date_start: undefined,
        date_end: undefined
      },
      colorMap: {}, // カテゴリ名と色を紐づけるカラーマップ
      selectedComparisonOption: ComparisonOption.YOY, // デフォルトで「前年の同月期間と比較」を選択
      isComparisonActive: prop.condition.isComparisonActive || false // 比較のチェックボックスのフラグ
    })

    // isComparisonActive の変更を監視する
    watch(
      () => prop.condition.isComparisonActive,
      (isActive) => {
        state.isComparisonActive = isActive
      }
    )

    // 「比較する」がチェックされた時の処理
    function handleComparison() {
      getComparisonData()
    }

    function fetcher(chartId, downloadType, parameters) {
      if (downloadType) {
        dlGetPriceDifferData(parameters, downloadType)
      } else {
        state.loading = true

        let stateName = 'tableData'
        if (Charts.comparison === chartId) {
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
                  getOption(chartId, res.data.data.list)
                })
              }
              formatterTableName(res.data.data.list)

              // scroll
              document
                .getElementById('category-price')
                .scrollIntoView({ behavior: 'smooth' })
            } else {
              ElMessage.error(res.data.message)
            }
          })
          .catch(() => {
            nextTick(() => {
              if (Charts.comparison === chartId) {
                state.comparisonData = []
              }
            })
          })
          .finally(() => {
            state.loading = false
          })
      }
    }

    function getData(downloadType) {
      if (downloadType) {
        fetcher(Charts.original, downloadType, formatter(downloadType))
      } else {
        // データ取得前に colorMap を初期化
        state.colorMap = {}

        fetcher(Charts.original, downloadType, formatter(), false)
      }

      if (state.isComparisonActive) {
        getComparisonData()
      }
    }

    function getComparisonData(downloadType) {
      const params = formatter(downloadType)

      switch (state.selectedComparisonOption) {
        case state.ComparisonOption.YOY: {
          const comparisonDate = getYoyDate(params.date_start, params.date_end)

          params.date_start = comparisonDate.date_start
          params.date_end = comparisonDate.date_end
          break
        }
        case state.ComparisonOption.RECENT: {
          const comparisonDate = getRecentDate(
            params.date_start,
            params.date_end
          )

          params.date_start = comparisonDate.date_start
          params.date_end = comparisonDate.date_end
          break
        }
      }

      state.comparisonDates = {
        date_start: params.date_start,
        date_end: params.date_end
      }

      fetcher(Charts.comparison, downloadType, params)
    }

    function formatterTableName(data) {
      state.tableName = [
        {
          label:
            prop.condition.show_type === 'sales'
              ? prop.condition.group_type === 'maker'
                ? `${$t('$stat_maker')}/${$t('$stat_sale')}(${$t(
                    '$stat_thousand_money'
                  )})`
                : `${$t('$stat_brand_name')}/${$t('$stat_sale')}(${$t(
                    '$stat_thousand_money'
                  )})`
              : prop.condition.show_type === 's_item_count'
              ? prop.condition.group_type === 'maker'
                ? `${$t('$stat_maker')}/${$t('$sku')}(${$t('$sku_unit')})`
                : `${$t('$stat_brand_name')}/${$t('$sku')}(${$t('$sku_unit')})`
              : prop.condition.group_type === 'maker'
              ? `${$t('$stat_maker')}/${$t('$stat_sale_num')}(${$t(
                  '$stat_num'
                )})`
              : `${$t('$stat_brand_name')}/${$t('$stat_sale_num')}(${$t(
                  '$stat_num'
                )})`,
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
        price_start: prop.condition.price_start,
        price_end: prop.condition.price_end,
        show_num: prop.condition.show_num,
        show_type: prop.condition.show_type,
        differ_num: prop.condition.differ_num,
        differ_price: prop.condition.differ_price,
        other_price: prop.condition.other_price,
        is_include_others: prop.condition.is_include_others,
        group_type: prop.condition.group_type,
        dl_type: downloadType, // 下载方式
        brand_id: prop.condition?.brand_id, // ブランドID
        brand_title: prop.condition?.brand_title, // ブランド名
        date_type: prop.condition.date_type,
        isComparisonActive: state.isComparisonActive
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

    /**
     * カラーマップを生成する
     *
     * @returns {{}}
     */
    function generateColorMap() {
      const colorMap = {}
      const allCategories = new Set()

      // 比較元データからカテゴリを収集
      if (state.tableData.length > 0) {
        state.tableData.forEach((item) => {
          if (item.maker_name !== '合計') {
            allCategories.add(item.maker_name)
          }
        })
      }

      // 比較先データからカテゴリを収集
      if (state.comparisonData.length > 0) {
        state.comparisonData.forEach((item) => {
          if (item.maker_name !== '合計') {
            allCategories.add(item.maker_name)
          }
        })
      }

      const colors = [...new Set(colorArr)]

      // カテゴリにカラーを割り当てる
      Array.from(allCategories)
        .filter(Boolean)
        .forEach((category, index) => {
          colorMap[category] = colors[index % colors.length]
        })

      return colorMap
    }

    function getOption(chartId, data) {
      let texts = ''
      let total = 0
      const seriesData = []
      const totalArr = []

      // チャート描画前に colorMap が空の場合は生成する
      if (Object.keys(state.colorMap).length === 0) {
        state.colorMap = generateColorMap()
      }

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

      switch (true) {
        case state.isComparisonActive && chartId === Charts.original:
          texts = `${texts} ※${$t('$stat_comparison_specified_period')}:${
            prop.condition?.date_start
          }〜${prop.condition?.date_end}`
          break
        case state.isComparisonActive && chartId === Charts.comparison:
          texts = `${texts} ※${$t('$stat_comparison_past_period')}:${
            state.comparisonDates.date_start
          }〜${state.comparisonDates.date_end}`
          break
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

        // カラーマップから該当するカテゴリの色を取得
        const itemColor = state.colorMap[item.name]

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
              itemColor +
              "'>" +
              item.name +
              '：</td> <td>{point.y:.2f}%</td></tr>'
          },
          color: itemColor
        })
      })

      Highcharts.chart(
        generateHighchartsConfig(
          Charts.original === chartId ? Charts.original : Charts.comparison,
          texts,
          seriesData
        )
      )
    }

    function generateHighchartsConfig(containerId, texts, seriesData) {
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
          events: {
            // 凡例のマウスオーバーとマウスアウト処理
            load: function (e) {
              e.preventDefault()

              // https://qiita.com/KazuyoshiGoto/items/6c3164248d5cc19bd299

              this.legend.allItems.forEach((item) =>
                Highcharts.addEvent(
                  item.legendItem.group.element,
                  'mouseover',
                  function (e) {
                    const seriesName = item.name

                    Highcharts.charts.forEach((chart) => {
                      if (!chart) {
                        return
                      }
                      const targetSeries = chart.series.find(
                        (s) => s.name === seriesName
                      )

                      if (!targetSeries) {
                        return
                      }

                      chart.series.forEach((series) => {
                        if (series) {
                          series.setState('inactive')
                        }
                      })

                      targetSeries.setState('hover')
                    })
                  }
                )
              )

              this.legend.allItems.forEach((item) =>
                Highcharts.addEvent(
                  item.legendItem.group.element,
                  'mouseout',
                  function (e) {
                    Highcharts.charts.forEach((chart) => {
                      if (!chart) {
                        return
                      }
                      chart.series.forEach((series) => {
                        if (!series) {
                          return
                        }
                        series.setState()
                      })
                      chart.tooltip.hide()
                    })
                  }
                )
              )
            }
          }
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
          formatter: function () {
            // カラーマップにもとづいて色を設定する
            const begin = `<div class="toolTip-table-div"><div class="toolTip-title">${this.points[0].key}</div><table><tbody>`

            let s = ''
            this.points.forEach((point) => {
              const seriesName = point.series.name
              const color = state.colorMap[seriesName] || point.series.color
              s += `<tr><td style="color:${color}">${seriesName}：</td><td>${Highcharts.numberFormat(
                point.y,
                2
              )}%</td></tr>`
            })

            const end = '</tbody></table></div>'
            return begin + s + end
          },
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
        plotOptions: {
          variwide: {
            stacking: 'normal'
          },
          series: {
            point: {
              events: {
                // チャートのマウスオーバー処理
                mouseOver: function (e) {
                  // e.preventDefault();

                  Highcharts.charts.forEach((chart) => {
                    if (!chart) {
                      return
                    }
                    if (containerId === chart.renderTo.id) {
                      return
                    }

                    const points = []
                    chart.series.forEach((series) => {
                      series.data.forEach((point) => {
                        if (
                          series.visible &&
                          point.category === this.category
                        ) {
                          points.push(point)
                        }
                      })
                    })
                    chart.tooltip.refresh(points)
                  })
                }
              }
            },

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
              },

              // 凡例のクリック処理
              legendItemClick: function (e) {
                e.preventDefault()

                const seriesName = this.name

                Highcharts.charts.forEach((chart) => {
                  if (!chart) {
                    return
                  }
                  chart.series.forEach((series) => {
                    const targetSeries = chart.series.find(
                      (s) => s.name === seriesName
                    )

                    if (series.name === seriesName) {
                      switch (series.visible) {
                        case true:
                          // クリックした項目以外を活性化する
                          chart.series.forEach((series) => {
                            if (series && series.name !== seriesName) {
                              series.setState('normal')
                            }
                          })

                          // クリックした項目を非表示にする
                          series.hide()
                          targetSeries.hide()
                          break
                        case false:
                          // クリックした項目以外は非活性にする
                          chart.series.forEach((series) => {
                            if (series && series.name !== seriesName) {
                              series.setState('inactive')
                            }
                          })

                          // クリックした項目を表示する
                          series.show()
                          targetSeries.show()
                          break
                      }
                    }
                  })
                })
              },

              // チャートのマウスアウト処理
              mouseOut: function (e) {
                e.preventDefault()

                Highcharts.charts.forEach((chart) => {
                  if (!chart) {
                    return
                  }
                  chart.tooltip.hide()
                })
              }
            }
          }
        },
        series: seriesData
      }
    }

    // 比較先のチャートが表示されたとき
    watch(
      () => state.isComparisonActive,
      (value, oldValue) => {
        if (!oldValue && value) {
          getData()
        }
        if (!value) {
          getData()
        }

        nextTick(() => {
          Highcharts.charts.forEach((chart) => {
            if (chart) {
              chart.reflow() // チャートをリサイズ
            }
          })
        })
      }
    )

    function openDialogWithBrand(name, price1, price2) {
      state.brandName = name
      state.minPrice = price1
      price2 = price2 * 1
      state.maxPrice = isNaN(price2) ? '' : price2
      state.showDialog = true

      // 构建完整的查询参数，包含所有表示条件
      const baseParams = new URLSearchParams({
        type: String(StatType.JAN_ASIN_HOT_ITEM),
        Cpage: state.market,
        brand_title: state.brandName,
        price_start: state.minPrice,
        price_end: state.maxPrice
      })

      // 添加其他重要的表示条件
      if (prop.condition?.cid_path) {
        baseParams.append('cid_path', prop.condition.cid_path)
      }
      if (prop.condition?.date_start) {
        baseParams.append('date_start', prop.condition.date_start)
      }
      if (prop.condition?.date_end) {
        baseParams.append('date_end', prop.condition.date_end)
      }
      if (prop.condition?.show_type) {
        baseParams.append('show_type', prop.condition.show_type)
      }
      if (prop.condition?.group_type) {
        baseParams.append('group_type', prop.condition.group_type)
      }
      if (prop.condition?.unique_shop_code) {
        baseParams.append('unique_shop_code', prop.condition.unique_shop_code)
      }
      if (prop.condition?.shop_title) {
        baseParams.append('shop_title', prop.condition.shop_title)
      }
      if (prop.condition?.maker_title) {
        baseParams.append('maker_title', prop.condition.maker_title)
      }
      if (prop.condition?.age) {
        baseParams.append('age', prop.condition.age)
      }
      if (prop.condition?.gender) {
        baseParams.append('gender', prop.condition.gender)
      }
      if (prop.condition?.show_num) {
        baseParams.append('show_num', prop.condition.show_num)
      }
      if (prop.condition?.differ_num) {
        baseParams.append('differ_num', prop.condition.differ_num)
      }
      if (prop.condition?.differ_price) {
        baseParams.append('differ_price', prop.condition.differ_price)
      }
      if (prop.condition?.other_price) {
        baseParams.append('other_price', prop.condition.other_price)
      }
      if (prop.condition?.is_include_others) {
        baseParams.append('is_include_others', prop.condition.is_include_others)
      }
      if (prop.condition?.brand_id) {
        baseParams.append('brand_id', prop.condition.brand_id)
      }
      if (prop.condition?.date_type) {
        baseParams.append('date_type', prop.condition.date_type)
      }

      const baseUrl = `${
        process.env.BASEURL
      }/v/statEnt?${baseParams.toString()}`

      // 为不同的链接设置不同的type参数
      state.url3 = baseUrl.replace(
        `type=${StatType.JAN_ASIN_HOT_ITEM}`,
        `type=${StatType.JAN_ASIN_HOT_ITEM}`
      )
      state.url5 = baseUrl.replace(
        `type=${StatType.JAN_ASIN_HOT_ITEM}`,
        `type=${StatType.HOT_ITEM}`
      )
      state.url4 = baseUrl.replace(
        `type=${StatType.JAN_ASIN_HOT_ITEM}`,
        `type=${StatType.SHOP}`
      )
    }

    function openDialogWithMaker(name, price1, price2) {
      state.makerName = name
      state.minPrice = price1
      price2 = price2 * 1
      state.maxPrice = isNaN(price2) ? '' : price2
      state.showDialog = true

      // 构建完整的查询参数，包含所有表示条件
      const baseParams = new URLSearchParams({
        type: String(StatType.JAN_ASIN_HOT_ITEM),
        Cpage: state.market,
        maker_title: state.makerName,
        price_start: state.minPrice,
        price_end: state.maxPrice
      })

      // 添加其他重要的表示条件
      if (prop.condition?.cid_path) {
        baseParams.append('cid_path', prop.condition.cid_path)
      }
      if (prop.condition?.date_start) {
        baseParams.append('date_start', prop.condition.date_start)
      }
      if (prop.condition?.date_end) {
        baseParams.append('date_end', prop.condition.date_end)
      }
      if (prop.condition?.show_type) {
        baseParams.append('show_type', prop.condition.show_type)
      }
      if (prop.condition?.group_type) {
        baseParams.append('group_type', prop.condition.group_type)
      }
      if (prop.condition?.unique_shop_code) {
        baseParams.append('unique_shop_code', prop.condition.unique_shop_code)
      }
      if (prop.condition?.shop_title) {
        baseParams.append('shop_title', prop.condition.shop_title)
      }
      if (prop.condition?.brand_title) {
        baseParams.append('brand_title', prop.condition.brand_title)
      }
      if (prop.condition?.age) {
        baseParams.append('age', prop.condition.age)
      }
      if (prop.condition?.gender) {
        baseParams.append('gender', prop.condition.gender)
      }
      if (prop.condition?.show_num) {
        baseParams.append('show_num', prop.condition.show_num)
      }
      if (prop.condition?.differ_num) {
        baseParams.append('differ_num', prop.condition.differ_num)
      }
      if (prop.condition?.differ_price) {
        baseParams.append('differ_price', prop.condition.differ_price)
      }
      if (prop.condition?.other_price) {
        baseParams.append('other_price', prop.condition.other_price)
      }
      if (prop.condition?.is_include_others) {
        baseParams.append('is_include_others', prop.condition.is_include_others)
      }
      if (prop.condition?.brand_id) {
        baseParams.append('brand_id', prop.condition.brand_id)
      }
      if (prop.condition?.date_type) {
        baseParams.append('date_type', prop.condition.date_type)
      }

      const baseUrl = `${
        process.env.BASEURL
      }/v/statEnt?${baseParams.toString()}`

      // 为不同的链接设置不同的type参数
      state.url3 = baseUrl.replace(
        `type=${StatType.JAN_ASIN_HOT_ITEM}`,
        `type=${StatType.JAN_ASIN_HOT_ITEM}`
      )
      state.url5 = baseUrl.replace(
        `type=${StatType.JAN_ASIN_HOT_ITEM}`,
        `type=${StatType.HOT_ITEM}`
      )
      state.url4 = baseUrl.replace(
        `type=${StatType.JAN_ASIN_HOT_ITEM}`,
        `type=${StatType.SHOP}`
      )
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
      getComparisonData,
      handleComparison,
      getSummaries,
      goTo,
      getAllAuth,
      StatType
    }
  }
}
</script>
<style scoped lang="scss">
#category-price {
  min-width: 0;
  width: 100%;
}

.title {
  align-items: center;
  display: flex;
}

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

.chart-select-menu-margin {
  margin-right: 3px;
}

.chart-content {
  height: 700px;
  max-width: 100%;
  width: 100%;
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

.showNoData {
  align-items: center;
  display: flex;
  height: 700px;
  justify-content: center;
}
</style>
