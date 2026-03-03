<template>
  <div id="asin-hot-item">
    <ResultFrame>
      <div v-if="!loading">
        <el-row>
          <el-col
            :span="item.span"
            v-for="(item, index) in resultList"
            :key="index"
          >
            <Total
              :title="item.title"
              :value="item.value"
              :msg="item.msg"
            ></Total>
          </el-col>
        </el-row>
      </div>
      <Scatter
        v-if="!loading"
        :showcharts="showcharts"
        :lineCompareOption="lineCompareOption"
        class="n-margin-bottom20"
        :title="$t('$stat_price_category_chart')"
        @getData="getData"
      ></Scatter>
      <CategoryList
        :categoryNum="categoryNum"
        v-if="categoryNum.length > 0 && !loading"
        class="n-margin-bottom20"
      ></CategoryList>
      <ChartFrame
        v-if="!loading"
        :chartId="chartId"
        @resize="resize"
        @download="getData"
        class="n-margin-bottom20"
        :collapse="true"
      >
        <template #title>
          <font-awesome-icon :icon="['fas', 'th-list']" class="b-mr-10" />
          {{
            condition.show_type === 'sales'
              ? $t('$stat_sale_top_item')
              : $t('$stat_sale_top_item_num')
          }}
        </template>
        <template #content>
          <NTable
            border
            :tableName="tableName"
            :tableData="tableData"
            :arraySpanMethod="arraySpanMethod"
          ></NTable>
        </template>
      </ChartFrame>
    </ResultFrame>
    <JanDialog ref="janRef"></JanDialog>
    <MakerDialog ref="makerRef" :markerObj="makerObj"></MakerDialog>
  </div>
</template>
<script>
import { reactive, ref, toRefs } from 'vue'
import { useRouter } from 'vue-router'

import { ElMessage } from 'element-plus'

import CategoryList from './component/CategoryList.vue'
import Scatter from './component/Scatter.vue'
import Total from './component/Total.vue'

import { getTrendData, _handleParams } from '@/api/stat'
import { $t } from '@/boot/i18n'
import ChartFrame from '@/components/ChartFrame'
import JanDialog from '@/components/JanDialog.vue'
import MakerDialog from '@/components/MakerDialog.vue'
import NTable from '@/components/NTable'
import ResultFrame from '@/components/ResultFrame'
import Tooltip from '@/components/Tooltip.vue'
import store from '@/store/index.js'
import { formatHeaderLabel } from '@/util/date'
import { NDownLoad } from '@/util/download'
import { statScatterOption } from '@/util/echartsOption'
import { numFormat } from '@/util/numFormat'

export default {
  name: 'AsinHotItem',
  components: {
    ResultFrame,
    ChartFrame,
    NTable,
    JanDialog,
    MakerDialog,
    CategoryList,
    Scatter,
    Total
  },
  props: ['condition'],
  setup(prop, { emit }) {
    const route = useRouter()
    const state = reactive({
      makerObj: {},
      market: route.currentRoute.value.query?.Cpage || 'rakuten',
      lineCompareOption: null,
      showcharts: false,
      showKey: false,
      tableData: [],
      tableName: [],
      categoryNum: [],
      resultList: [],
      loading: false
    })
    function getData(downloadType) {
      if (downloadType) {
        let params = formatter(downloadType)
        params = _handleParams(params)
        NDownLoad(params, '/stat/get-trend-data', downloadType)
        return
      }
      state.tableData = []
      state.showcharts = false
      state.lineCompareOption = null
      state.categoryNum = []
      state.loading = true
      getTrendData(formatter(downloadType))
        .then((res) => {
          if (res.data.code === 20000) {
            state.categoryNum = res.data.data.summary?.category_num || []
            let isDouble = false
            if (getAllAuth('HotItemDouble')) {
              isDouble = true
            }
            state.resultList = [
              {
                title:
                  $t('$stat_specified_condition') +
                  (prop.condition.show_type === 'sales'
                    ? $t('$stat_k_money_unit')
                    : $t('$stat_k_mum_unit')),
                value: 0,
                span: 5,
                msg: $t('$hotShop_index2')
              },
              {
                title:
                  $t('$stat_jan_top300', { value: isDouble ? 300 : 150 }) +
                  (prop.condition.show_type === 'sales'
                    ? $t('$stat_k_money_unit')
                    : $t('$stat_k_mum_unit')),
                value: 0,
                span: 5
              },
              { title: $t('$stat_share'), value: 0, span: 3 },
              { title: $t('$stat_shop_num'), value: 0, span: 3, msg: $t('$hotShop_index2')},
              { title: $t('$stat_item_num'), value: 0, span: 4, msg: $t('$hotShop_index2')},
              { title: $t('$stat_avg_price'), value: 0, span: 4, msg: $t('$hotShop_index2')}
            ]
            state.resultList[0].value =
              prop.condition.show_type === 'sales'
                ? numFormat(res.data.data.summary.condition_total / 1000)
                : numFormat(res.data.data.summary.condition_total)
            state.resultList[1].value =
              prop.condition.show_type === 'sales'
                ? numFormat(res.data.data.summary.top_total / 1000)
                : numFormat(res.data.data.summary.top_total)
            state.resultList[2].value = res.data.data.summary.top_share
              ? res.data.data.summary.top_share + '%'
              : '0%'
            state.resultList[3].value = res.data.data.summary.shop_num
              ? numFormat(res.data.data.summary.shop_num)
              : 0
            state.resultList[4].value = res.data.data.summary.item_num
              ? numFormat(res.data.data.summary.item_num)
              : 0
            state.resultList[5].value = res.data.data.summary.avg_price
              ? numFormat(res.data.data.summary.avg_price)
              : '-'
            if (res.data.data.list?.length > 0) {
              getCharts(res.data.data.list)
              formatterData(res.data.data)
            }
            formatterTableName(res.data.data.dates)

            // scroll
            document
              .getElementById('asin-hot-item')
              .scrollIntoView({ behavior: 'smooth' })
          } else {
            ElMessage.error(res.data.message)
          }
        })
        .finally(() => {
          state.loading = false
        })
    }
    const janRef = ref(null)
    const makerRef = ref(null)

    function formatterTableName(dates) {
      state.tableName = [
        {
          label: $t('$stat_rank'),
          width: 60,
          prop: 'index',
          fixed: true
        },
        {
          label: $t('$stat_item_title'),
          width: 'auto',
          fixed: true,
          minWidth: 250,
          render(h, scope) {
            if (scope?.maker_title === $t('$stat_all')) {
              return (
                <div>
                  <span style="margin-left: 20px;" title={scope.title}>
                    {scope.title}
                  </span>
                </div>
              )
            } else {
              return (
                <div style="display:flex;flex-flow: row nowrap; alige-item: flex-start;justify-content:flex-start;">
                  <img src={scope.item_image} width="60" height="60" />
                  <a
                    style="margin-left: 20px;flex:1;width:0;"
                    class="shop-hover-underline line-clamp-4"
                    target="_blank"
                    title={scope.title}
                    href={scope.item_url}
                  >
                    {scope.title}
                  </a>
                </div>
              )
            }
          }
        },
        {
          label: $t('$stat_maker'),
          width: 180,
          fixed: true,
          render(h, scope) {
            if (scope?.maker_title === $t('$stat_all')) {
              return (
                <div>
                  <span>{scope.maker_title}</span>
                </div>
              )
            } else {
              return (
                // <div class="maker-table">
                //   <span>{scope.maker_title}</span>
                //   <span onClick={() => openDialog(scope)} class="btn-maker">
                //     {$t('$stat_update_maker')}
                //   </span>
                // </div>
                <div>
                  <span>{scope.maker_title}</span>
                </div>
              )
            }
          }
        },
        {
          label: $t('$stat_brand_amazon'),
          width: 200,
          prop: 'brand_name_amazon',
          headerRender(h, scope) {
            return (
              <div>
                <span>{$t('$stat_brand_amazon')}</span>
                <Tooltip msg={$t('$stat_brand_tooltip')}></Tooltip>
              </div>
            )
          }
        },
        {
          label: $t('$stat_ASIN'),
          width: 150,
          prop: 'asin',
          render(h, scope) {
            if (scope?.maker_title === $t('$stat_all')) {
              return (
                <div class="table-column">
                  <span>
                    {prop.condition.show_type === 'sales'
                      ? $t('$stat_sales_price')
                      : $t('$stat_sales_num_price')}
                  </span>
                  <span
                    class={getAllAuth('StatEntRateVisible') ? '' : 'no-bottom'}
                  >
                    {$t('$stat_avg_price')}
                  </span>
                  <span class={getAllAuth('StatEntRateVisible') ? '' : 'none'}>
                    {$t('$stat_sale_share')}
                  </span>
                </div>
              )
            } else {
              return (
                <div>
                  <span>{scope.asin}</span>
                </div>
              )
            }
          }
        },
        {
          label: $t('$stat_JAN'),
          width: 150,
          prop: 'jan',
          fitColumn: true,
          render(h, scope) {
            if (scope?.maker_title === $t('$stat_all')) {
              return (
                <div class="table-column">
                  <span>
                    {prop.condition.show_type === 'sales'
                      ? $t('$stat_sales_price')
                      : $t('$stat_sales_num_price')}
                  </span>
                  <span
                    class={getAllAuth('StatEntRateVisible') ? '' : 'no-bottom'}
                  >
                    {$t('$stat_avg_price')}
                  </span>
                  <span class={getAllAuth('StatEntRateVisible') ? '' : 'none'}>
                    {$t('$stat_sale_share')}
                  </span>
                </div>
              )
            } else {
              if (scope.jan === '--' || !getAllAuth('StatEntJanTitleChange')) {
                return (
                  <div>
                    <span>{scope.jan}</span>
                  </div>
                )
              } else {
                return (
                  <div>
                    <span
                      onClick={() => {
                        janRef.value.openDialog(scope.jan)
                      }}
                      class="shop-hover-underline"
                    >
                      {scope.jan}
                    </span>
                  </div>
                )
              }
            }
          }
        },
        {
          label: $t('$stat_sale_first_month'),
          width: 120,
          prop: 'first_date'
        },
        {
          label:
            prop.condition.show_type === 'sales'
              ? getAllAuth('StatEntRateVisible')
                ? $t('$stat_jan_sales_table')
                : $t('$stat_jan_sales_table1')
              : getAllAuth('StatEntRateVisible')
              ? $t('$stat_jan_salesNum_table')
              : $t('$stat_jan_salesNum_table1'),
          width: 320,
          align: 'left',
          children: getChildren(dates)
        }
      ]

      if (
        (state.market === 'amazon' || state.market === 'amazontree') &&
        getAllAuth('StatEntAmazonBrandAnalysis')
      ) {
        state.tableName.splice(4, 0, {
          label: $t('$stat_brand'),
          width: 200,
          render(h, scope) {
            return (
              <div>
                <span>{scope.brand_name}</span>
              </div>
            )
          }
        })
      }
      // if (!getAllAuthEnt('AsinVisble')) {
      //   state.tableName.splice(4, 1)
      // }
    }

    function formatterData(data) {
      let arr = []
      if (data?.list?.length > 0) {
        arr = arr.concat(data?.list)
      }
      arr.forEach((item) => {
        const obj = {
          index: item.index,
          item_url: item.info.item_url,
          item_image: item.info.item_image,
          title: item.title?.substring(0, 200),
          maker_title: item.info.maker_title,
          jan: item.info.jan && item.info.jan !== '0' ? item.info.jan : '--',
          asin:
            item.info.asin && item.info.asin !== '0' ? item.info.asin : '--',
          brand_name: item.info.brand_name,
          brand_name_amazon: item.info.brand_name_amazon,
          first_date: item.info.first_date
        }
        item.trend.push(item.total)
        item.trend.forEach((item, index) => {
          obj['date' + index] = item
        })
        state.tableData.push(obj)
      })
      const TotalArr = []
      if (data.total_data) {
        state.isNeedTotal = true
        TotalArr.push(
          data.total_data.top_sum,
          data.total_data.condition_sum,
          data.total_data.category_sum,
          data.total_data.category_sum_cut
        )
      } else {
        state.isNeedTotal = false
      }

      TotalArr.forEach((item) => {
        const obj = {
          index: item.index,
          item_image: '',
          title: item.title,
          brand_name: '',
          maker_title: $t('$stat_all'),
          jan: '',
          asin: '',
          first_date: ''
        }
        item.trend.push(item.total)
        item.trend.forEach((item, index) => {
          obj['date' + index] = item
        })
        state.tableData.push(obj)
      })
    }

    function getChildren(dates) {
      const arr = []
      dates.forEach((item, index) => {
        arr.push({
          width: 160,
          align: 'right',
          headerRender(h, scope) {
            const formatted = formatHeaderLabel(item)
            return <div>{formatted}</div>
          },
          render(h, scope) {
            return (
              <div class="table-column">
                <span>
                  {prop.condition.show_type === 'sales'
                    ? numFormat(scope['date' + index]?.sales / 1000)
                    : numFormat(scope['date' + index]?.num)}
                </span>
                <span
                  class={getAllAuth('StatEntRateVisible') ? '' : 'no-bottom'}
                >
                  {numFormat(scope['date' + index]?.price)}
                </span>
                <span class={getAllAuth('StatEntRateVisible') ? '' : 'none'}>
                  {prop.condition.show_type === 'sales'
                    ? numFormat(scope['date' + index]?.sales_share * 100, 2) +
                      '%'
                    : numFormat(scope['date' + index]?.num_share * 100, 2) +
                      '%'}
                </span>
              </div>
            )
          }
        })
      })
      arr.push({
        label: $t('$stat_total'),
        width: 160,
        align: 'right',
        prop: 'date' + dates.length,
        render(h, scope) {
          return (
            <div class="table-column">
              <span>
                {prop.condition.show_type === 'sales'
                  ? numFormat(scope['date' + dates.length]?.sales / 1000)
                  : numFormat(scope['date' + dates.length]?.num)}
              </span>
              <span class={getAllAuth('StatEntRateVisible') ? '' : 'no-bottom'}>
                {numFormat(scope['date' + dates.length]?.price)}
              </span>
              <span class={getAllAuth('StatEntRateVisible') ? '' : 'none'}>
                {prop.condition.show_type === 'sales'
                  ? numFormat(
                      scope['date' + dates.length]?.sales_share * 100,
                      2
                    ) + '%'
                  : numFormat(
                      scope['date' + dates.length]?.num_share * 100,
                      2
                    ) + '%'}
              </span>
            </div>
          )
        }
      })
      return arr
    }
    function getAllAuth(auth) {
      return store.getters['example/getAllAuth'](auth)
    }
    function formatter(download) {
      return {
        market: state.market === 'amazon' ? 'amazontree' : state.market, // 市场
        product_type: 'ent',
        cid_path: prop.condition?.cid_path, // 类目id
        date_start: prop.condition?.date_start, // 开始日期
        date_end: prop.condition?.date_end, // 结束日期
        date_type: prop.condition?.date_type,
        unique_shop_code: prop.condition?.unique_shop_code, // 店铺code
        shop_title: prop.condition?.shop_title, // 店铺code
        maker_title: prop.condition?.maker_title, // maker名称
        maker_id: prop.condition?.maker_id, // makerID
        price_start: prop.condition?.price_start,
        price_end: prop.condition?.price_end,
        age: prop.condition?.age, // 年龄
        gender: prop.condition?.gender, // 性别
        segment_type: 'asin',
        show_type: prop.condition.show_type,
        sort_type: prop.condition.sort_type,
        item_keyword: prop.condition?.keyword?.key,
        dl_type: download, // 下载方式
        brand_id: prop.condition?.brand_id, // ブランドID
        brand_title: prop.condition?.brand_title // ブランド名
      }
    }
    function arraySpanMethod({ row, column, rowIndex, columnIndex }) {
      // if (getAllAuthEnt('AsinVisble')) {
      if (columnIndex === 4) {
        if (rowIndex >= state.tableData.length - 4 && state.isNeedTotal) {
          return [1, 3]
        }
      }
      if (columnIndex === 6 || columnIndex === 5) {
        if (rowIndex >= state.tableData.length - 4 && state.isNeedTotal) {
          return [0, 0]
        }
      }
      // } else {
      //   if (columnIndex === 4) {
      //     if (rowIndex >= state.tableData.length - 4 && state.isNeedTotal) {
      //       return [1, 2]
      //     }
      //   }
      //   if (columnIndex === 5) {
      //     if (rowIndex >= state.tableData.length - 4 && state.isNeedTotal) {
      //       return [0, 0]
      //     }
      //   }
      // }
    }
    function getCharts(data) {
      const arr = []
      data.forEach((item, index) => {
        const data = {
          name: index + 1 + '.  ' + item.info.item_title,
          value: [item.total.price, item.total.num]
        }
        arr.push(data)
      })
      state.lineCompareOption = statScatterOption(arr)
      state.showcharts = true
    }

    return {
      ...toRefs(state),
      janRef,
      makerRef,
      arraySpanMethod,
      getData
    }
  }
}
</script>
<style scoped lang="scss">
.mainBox {
  margin-top: -20px;

  :deep(.main) {
    padding: 0;
    width: 100%;
  }
}

.frame-title {
  :deep(.main) {
    margin: 0 15px !important;
    width: calc(100% - 30px);
  }
}

.el-col {
  font-size: 12px;
  padding: 0 15px;
}

.category {
  align-items: center;
  display: flex;
  flex-flow: row nowrap;
  justify-content: flex-start;

  .question-mark {
    background: url('src/assets/img/question-mark.png') no-repeat;
    cursor: pointer;
    display: inline-block;
    height: 22px;
    margin: 0 2px;
    vertical-align: middle;
    width: 19px;
  }

  .text-black {
    margin-left: 400px;
  }
}
</style>
