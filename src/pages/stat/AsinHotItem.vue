<template>
  <div class="mainBox">
    <div class="frame-title">
      <ConditionFrame icon="fas fa-sliders-h">
        <ItemCondition
          @callback="callback"
          :placeholder="$t('$stat_key_placholder')"
        ></ItemCondition>
      </ConditionFrame>
    </div>
    <ResultFrame>
      <div>
        <el-row>
          <el-col :span="4" v-for="(item, index) in resultList" :key="index">
            <Total
              :title="item.title"
              :value="item.value"
              :msg="item.msg"
            ></Total>
          </el-col>
        </el-row>
      </div>
      <Scatter
        :showcharts="showcharts"
        :lineCompareOption="lineCompareOption"
        class="n-margin-bottom20"
        :title="$t('$stat_price_category_chart')"
        @getData="getData"
      ></Scatter>
      <CategoryList
        :categoryNum="categoryNum"
        v-if="categoryNum.length > 0"
        class="n-margin-bottom20"
      ></CategoryList>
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
          {{ $t('$stat_sale_top_item') }}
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

import { getTrendData } from 'src/api/stat'
import { $t } from 'src/boot/i18n'
import store from 'src/store/index.js'
import { NDownLoad } from 'src/util/download'
import { statScatterOption } from 'src/util/echartsOption'
import { numFormat } from 'src/util/numFormat'

import ChartFrame from 'src/components/ChartFrame'
import ConditionFrame from 'src/components/ConditionFrame'
import JanDialog from 'src/components/JanDialog.vue'
import MakerDialog from 'src/components/MakerDialog.vue'
import NTable from 'src/components/NTable'
import ResultFrame from 'src/components/ResultFrame'
import Tooltip from 'src/components/Tooltip.vue'

import CategoryList from './component/CategoryList.vue'
import ItemCondition from './component/ItemCondition.vue'
import Scatter from './component/Scatter.vue'
import Total from './component/Total.vue'

export default {
  name: 'AsinHotItem',
  components: {
    ConditionFrame,
    ResultFrame,
    ChartFrame,
    NTable,
    JanDialog,
    MakerDialog,
    ItemCondition,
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
      showType: 'sales',
      sortType: 'total',
      keyword: {},
      showKey: false,
      tableData: [],
      tableName: [],
      categoryNum: [],
      resultList: []
    })
    function getData(downloadType) {
      if (downloadType) {
        NDownLoad(formatter(downloadType), '/stat/get-trend-data', downloadType)
        return
      }
      state.tableData = []
      state.showcharts = false
      state.lineCompareOption = null
      state.categoryNum = []
      getTrendData(formatter(downloadType)).then((res) => {
        if (res.data.code === 20000) {
          state.categoryNum = res.data.data.summary?.category_num || []
          let isDouble = false
          if (getAllAuthEnt('HotProductDouble')) {
            isDouble = true
          }
          state.resultList = [
            {
              title:
                $t('$stat_specified_condition') +
                (state.showType === 'sales'
                  ? $t('$stat_k_money_unit')
                  : $t('$stat_k_mum_unit')),
              value: 0,
              msg: $t('$hotShop_index2')
            },
            {
              title:
                $t('$stat_jan_top300', { value: isDouble ? 300 : 150 }) +
                (state.showType === 'sales'
                  ? $t('$stat_k_money_unit')
                  : $t('$stat_k_mum_unit')),
              value: 0
            },
            { title: $t('$stat_share'), value: 0 },
            { title: $t('$stat_shop_num'), value: 0 },
            { title: $t('$stat_item_num'), value: 0 },
            { title: $t('$stat_avg_price'), value: 0 }
          ]
          state.resultList[0].value =
            state.showType === 'sales'
              ? numFormat(res.data.data.summary.condition_total / 1000)
              : numFormat(res.data.data.summary.condition_total)
          state.resultList[1].value =
            state.showType === 'sales'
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
            : 0
          if (res.data.data.list?.length > 0) {
            getCharts(res.data.data.list)
            formatterData(res.data.data)
          }
          formatterTableName(res.data.data.dates)
          if (state.keyword.key !== '') {
            const keywordList =
              JSON.parse(localStorage.getItem('keyWordList')) || []
            if (keywordList.length < 1) {
              keywordList.unshift(state.keyword)
            } else {
              let flag = true
              keywordList.forEach((item) => {
                if (item.key === state.keyword.key) {
                  flag = false
                }
              })
              if (flag) {
                keywordList.unshift(state.keyword)
              }
            }
            keywordList.forEach((item, index) => {
              if (item === '') {
                keywordList.splice(index, 1)
              }
            })
            localStorage.setItem('keyWordList', JSON.stringify(keywordList))
          }
        } else {
          ElMessage.error(res.data.message)
        }
      })
    }
    function callback(params) {
      state.showType = params.showType
      state.sortType = params.sortType
      state.keyword = params.keyword
      getData('')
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
                <div style="display:flex;flex-flow: row nowarp; alige-item: flex-start;justify-content:flex-start;">
                  <img src={scope.item_image} width="60" height="60" />
                  <span style="margin-left: 20px;" title={scope.title}>
                    {scope.title}
                  </span>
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
          label: $t('$stat_brand'),
          width: 180,
          prop: 'brand_name',
          headerRender(h, scope) {
            return (
              <div>
                <span>{$t('$stat_brand')}</span>
                <Tooltip msg={$t('$stat_brand_tootip')}></Tooltip>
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
                    {state.showType === 'sales'
                      ? $t('$stat_sales_price')
                      : $t('$stat_sales_num_price')}
                  </span>
                  <span class={getAllAuthEnt('RateVisible') ? '' : 'no-bottom'}>
                    {$t('$stat_avg_price')}
                  </span>
                  <span class={getAllAuthEnt('RateVisible') ? '' : 'none'}>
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
                    {state.showType === 'sales'
                      ? $t('$stat_sales_price')
                      : $t('$stat_sales_num_price')}
                  </span>
                  <span class={getAllAuthEnt('RateVisible') ? '' : 'no-bottom'}>
                    {$t('$stat_avg_price')}
                  </span>
                  <span class={getAllAuthEnt('RateVisible') ? '' : 'none'}>
                    {$t('$stat_sale_share')}
                  </span>
                </div>
              )
            } else {
              if (scope.jan === '--') {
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
            state.showType === 'sales'
              ? getAllAuthEnt('RateVisible')
                ? $t('$stat_jan_sales_table')
                : $t('$stat_jan_sales_table1')
              : getAllAuthEnt('RateVisible')
              ? $t('$stat_jan_salesNum_table')
              : $t('$stat_jan_salesNum_table1'),
          width: 320,
          align: 'left',
          children: getChildren(dates)
        }
      ]
      if (!getAllAuthEnt('AsinVisble')) {
        state.tableName.splice(4, 1)
      }
    }
    function formatterData(data) {
      let arr = []
      if (data?.list?.length > 0) {
        arr = arr.concat(data?.list)
      }
      arr.forEach((item) => {
        const obj = {
          index: item.index,
          item_image: item.info.item_image,
          title: item.title?.substring(0, 200),
          maker_title: item.info.maker_title,
          jan: item.info.jan && item.info.jan !== '0' ? item.info.jan : '--',
          asin:
            item.info.asin && item.info.asin !== '0' ? item.info.asin : '--',
          brand_name: item.info.brand_name,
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
          headerRender(h, scope) {
            return <div>{item.substring(0, 7).replace('-', '')}</div>
          },
          render(h, scope) {
            return (
              <div class="table-column">
                <span>
                  {state.showType === 'sales'
                    ? numFormat(scope['date' + index]?.sales / 1000)
                    : numFormat(scope['date' + index]?.num)}
                </span>
                <span class={getAllAuthEnt('RateVisible') ? '' : 'no-bottom'}>
                  {numFormat(scope['date' + index]?.price)}
                </span>
                <span class={getAllAuthEnt('RateVisible') ? '' : 'none'}>
                  {state.showType === 'sales'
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
        prop: 'date' + dates.length,
        render(h, scope) {
          return (
            <div class="table-column">
              <span>
                {state.showType === 'sales'
                  ? numFormat(scope['date' + dates.length]?.sales / 1000)
                  : numFormat(scope['date' + dates.length]?.num)}
              </span>
              <span class={getAllAuthEnt('RateVisible') ? '' : 'no-bottom'}>
                {numFormat(scope['date' + dates.length]?.price)}
              </span>
              <span class={getAllAuthEnt('RateVisible') ? '' : 'none'}>
                {state.showType === 'sales'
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
    function getAllAuthEnt(auth) {
      return store.getters['example/getAllAuthEnt'](auth)
    }
    function formatter(download) {
      return {
        market: state.market === 'amazon' ? 'amazontree' : state.market, // 市场
        product_type: 'ent',
        cid_path: prop.condition?.cid_path, // 类目id
        date_start: prop.condition?.date_start, // 开始日期
        date_end: prop.condition?.date_end, // 结束日期
        unique_shop_code: prop.condition?.unique_shop_code, // 店铺code
        shop_title: prop.condition?.shop_title, // 店铺code
        maker_title: prop.condition?.maker_title, // maker名称
        price_start: prop.condition?.price_start,
        price_end: prop.condition?.price_end,
        age: prop.condition?.age, // 年龄
        gender: prop.condition?.gender, // 性别
        calculation: prop.condition?.calculation, // 算法
        segment_type: 'asin',
        show_type: state.showType,
        sort_type: state.sortType,
        item_keyword: state.keyword.key,
        dl_type: download // 下载方式
      }
    }
    function arraySpanMethod({ row, column, rowIndex, columnIndex }) {
      if (getAllAuthEnt('AsinVisble')) {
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
      } else {
        if (columnIndex === 4) {
          if (rowIndex >= state.tableData.length - 4 && state.isNeedTotal) {
            return [1, 2]
          }
        }
        if (columnIndex === 5) {
          if (rowIndex >= state.tableData.length - 4 && state.isNeedTotal) {
            return [0, 0]
          }
        }
      }
    }
    function getCharts(data) {
      const arr = []
      data.forEach((item, index) => {
        const data = {
          name: item.info.item_title + index,
          value: [item.total.price, item.total.num]
        }
        arr.push(data)
      })
      state.lineCompareOption = statScatterOption(arr)
      state.showcharts = true
    }
    // function openDialog(marketObj) {
    //   state.makerObj = marketObj
    //   makerRef.value.openDialog()
    // }
    return {
      ...toRefs(state),
      janRef,
      makerRef,
      arraySpanMethod,
      getData,
      callback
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
    background: url("src/assets/img/question-mark.png") no-repeat;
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
