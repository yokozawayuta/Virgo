<template>
  <div class="mainBox">
    <div class="frame-title">
      <ConditionFrame icon="fas fa-sliders-h">
        <ItemCondition
          @callback="callback"
          :placeholder="
            market === 'amazon'
              ? $t('$stat_key_placholder1')
              : $t('$stat_placholder_item')
          "
        ></ItemCondition>
      </ConditionFrame>
    </div>
    <ResultFrame>
      <div>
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
        :collapse="true"
      >
        <template #title>
          <q-icon
            name="fa fa-fw aj_panel-header-icon-primary fa-th-list"
          ></q-icon>
          {{ $t('$stat_sale_top') }}
        </template>
        <template #content>
          <NTable
            border
            :tableName="tableName"
            :tableData="tableData"
            :arraySpanMethod="arraySpanMethod"
            style="height: 100%"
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
import { cloneDeep } from 'lodash'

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
import NormalBtn from 'src/components/NormalBtn'
import ResultFrame from 'src/components/ResultFrame'
import Tooltip from 'src/components/Tooltip.vue'

import CategoryList from './component/CategoryList'
import ItemCondition from './component/ItemCondition.vue'
import Scatter from './component/Scatter.vue'
import Total from './component/Total.vue'
import AddItemDialogVue from './component/addItemDialog.vue'
import AddShopDialogVue from './component/addShopDialog.vue'

export default {
  name: 'HotItem',
  components: {
    ConditionFrame,
    ResultFrame,
    ChartFrame,
    NTable,
    JanDialog,
    MakerDialog,
    Scatter,
    ItemCondition,
    Total,
    CategoryList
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
      keyword: '',
      tableData: [],
      tableName: [],
      categoryNum: [],
      resultList: [],
      isNeedTotal: true,
      isShow:
        route.currentRoute.value.query?.Cpage === 'rakuten'
          ? getAllAuthEnt('RakutenShopSearch')
          : route.currentRoute.value.query?.Cpage === 'yahoo'
          ? getAllAuthEnt('YahooShopSearch')
          : getAllAuthEnt('AmazonShopSearch')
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
          let isDouble = false
          if (getAllAuthEnt('HotItemDouble')) {
            isDouble = true
          }
          state.categoryNum = res.data.data.summary?.category_num || []
          state.resultList = [
            {
              title:
                $t('$stat_specified_condition') +
                (state.showType === 'sales'
                  ? $t('$stat_k_money_unit')
                  : $t('$stat_k_mum_unit')),
              value: 0,
              span: 4,
              msg: $t('$hotShop_index2')
            },
            {
              title:
                $t('$stat_item_top300', { value: isDouble ? 300 : 150 }) +
                (state.showType === 'sales'
                  ? $t('$stat_k_money_unit')
                  : $t('$stat_k_mum_unit')),
              value: 0,
              span: 4
            },
            { title: $t('$stat_share'), value: 0, span: 4 },
            { title: $t('$stat_shop_num'), value: 0, span: 4 },
            { title: $t('$stat_item_number'), value: 0, span: 4 },
            { title: $t('$stat_avg_price'), value: 0, span: 4 }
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
    const janRef = ref(null)
    const makerRef = ref(null)
    function formatterTableName(dates) {
      const arr = [
        // 顺位，asin，商品名，店铺名，jan，maker，brand，初回売上計上月， 相同
        {
          label: $t('$stat_rank'),
          width: 60,
          fixed: true,
          prop: 'index'
        },
        {
          label: $t('$stat_ASIN'),
          width: 150,
          fixed: true,
          prop: 'asin',
          render(h, scope) {
            if (scope?.maker_title === $t('$stat_all')) {
              return (
                <div class="table-column">
                  <span style="margin-left: 20px;">{scope.title}</span>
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
          label: $t('$stat_item_name'),
          width: 'auto',
          fixed: true,
          minWidth: 250,
          render(h, scope) {
            if (scope?.maker_title === $t('$stat_all')) {
              return (
                <div>
                  <span style="margin-left: 20px;">{scope.title}</span>
                </div>
              )
            } else {
              return (
                <div style="display:flex;flex-flow: column; alige-item: flex-start;justify-content:flex-start;">
                  <div style="display:flex;flex-flow: row nowarp; alige-item: flex-start;justify-content:flex-start;">
                    <img src={scope.item_image} width="60" height="60" />
                    <a
                      style="margin-left: 20px;flex:1;width:0;"
                      class="shop-hover-underline"
                      target="_blank"
                      href={scope.item_url}
                    >
                      {' '}
                      {scope.title}
                    </a>
                  </div>
                  <div class="item-btn">
                    <AddItemDialogVue
                      label={$t('$stat_add_item_analysis')}
                      checked={[{ unique_item_code: scope.unique_item_code }]}
                      key={scope.platform_shop_code}
                      onAddSuccess={() => getData()}
                    ></AddItemDialogVue>
                  </div>
                </div>
              )
            }
          }
        },
        {
          label: $t('$shopName'),
          width: 200,
          fixed: true,
          render(h, scope) {
            if (scope?.maker_title === $t('$stat_all')) {
              return (
                <div>
                  <span>{scope.maker_title}</span>
                </div>
              )
            } else {
              if (scope.shop_noticeable > 0) {
                // 可追击
                if (scope.shop_noticed > 0) {
                  return (
                    <div class="maker-table">
                      <i class="fas fa-star super-star"></i>
                      <a
                        target="_blank"
                        href={scope.shop_url}
                        class="shop-hover-underline"
                      >
                        {scope.shop_title}
                      </a>
                      {state.isShow ? (
                        <span class="add-btn" onClick={() => goToInfo(scope)}>
                          <i
                            class="far fa-chart-bar"
                            style="margin-right: 10px"
                          ></i>
                          {$t('$stat_info')}
                        </span>
                      ) : (
                        ''
                      )}
                    </div>
                  )
                } else {
                  return (
                    <div class="maker-table">
                      <a
                        target="_blank"
                        href={scope.shop_url}
                        class="shop-hover-underline"
                      >
                        {scope.shop_title}
                      </a>
                      {state.isShow ? (
                        <span class="add-btn" onClick={() => goToInfo(scope)}>
                          <i
                            class="far fa-chart-bar"
                            style="margin-right: 10px"
                          ></i>
                          {$t('$stat_info')}
                        </span>
                      ) : (
                        ''
                      )}
                      <div class="item-btn">
                        <AddShopDialogVue
                          label={$t('$hotShop_table5')}
                          checked={[
                            { platform_shop_code: scope.platform_shop_code }
                          ]}
                          key={scope.platform_shop_code}
                          onAddSuccess={($event) => shopSuccess($event)}
                        ></AddShopDialogVue>
                      </div>
                    </div>
                  )
                }
              } else {
                // 店铺不可追击
                return (
                  <div class="maker-table">
                    <a
                      target="_blank"
                      href={scope.shop_url}
                      class="shop-hover-underline"
                    >
                      {scope.shop_title}
                    </a>
                    {state.isShow ? (
                      <span class="add-btn" onClick={() => goToInfo(scope)}>
                        <i
                          class="far fa-chart-bar"
                          style="margin-right: 10px"
                        ></i>
                        {$t('$stat_info')}
                      </span>
                    ) : (
                      ''
                    )}
                    <p>
                      <NormalBtn
                        class="btn disabled-btn"
                        label={$t('$hotShop_table5')}
                        disabled={true}
                      ></NormalBtn>
                      <Tooltip msg={$t('$hotShop_table22')}></Tooltip>
                    </p>
                  </div>
                )
              }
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
              return (
                <div>
                  <span>{scope.jan}</span>
                </div>
              )
            }
          }
        },
        {
          label: $t('$stat_maker'),
          width: 180,
          render(h, scope) {
            return (
              <div class="maker-table">
                <span>{scope.maker_title}</span>
              </div>
            )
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
          },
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
              return <div>{scope.brand_name}</div>
            }
          }
        },
        {
          label: $t('$stat_sale_first_month'),
          width: 120,
          prop: 'first_date',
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
              return <div>{scope.first_date}</div>
            }
          }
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
      if (state.market === 'amazon') {
        const arr1 = cloneDeep(arr)
        if (!getAllAuthEnt('HotItemJanMaker')) {
          // 有jan，maker 权限
          arr1.splice(4, 2)
        }
        state.tableName = arr1
      } else {
        const arr1 = cloneDeep(arr)
        arr1.splice(1, 1)
        arr1.splice(5, 1)
        if (!getAllAuthEnt('HotItemJanMaker')) {
          // 有jan，maker 权限
          arr1.splice(3, 2)
        }
        state.tableName = arr1
      }
    }
    function callback(params) {
      state.showType = params.showType
      state.sortType = params.sortType
      state.keyword = params.keyword
      getData()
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
          title: item.info.item_title,
          shop_title: item.info.shop_title,
          shop_url: item.info.shop_url,
          unique_item_code: item.info.unique_item_code,
          shop_noticeable: item.info.shop_noticeable,
          shop_noticed: item.info.shop_noticed,
          platform_shop_code: item.info.platform_shop_code,
          item_url: item.info.item_url,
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
          item_img: '',
          title: item.title,
          brand_name: '',
          maker_title: $t('$stat_all'),
          jan: '--',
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
        segment_type: 'item',
        show_type: state.showType,
        sort_type: state.sortType,
        item_keyword: state.keyword.key,
        dl_type: download // 下载方式
      }
    }
    function arraySpanMethod({ row, column, rowIndex, columnIndex }) {
      if (state.market === 'amazon') {
        // ent版亚马逊
        if (columnIndex === 1) {
          if (rowIndex >= state.tableData.length - 4 && state.isNeedTotal) {
            return [1, 2]
          }
        }
        if (columnIndex === 2) {
          if (rowIndex >= state.tableData.length - 4 && state.isNeedTotal) {
            return [0, 0]
          }
        }
        if (getAllAuthEnt('HotItemJanMaker')) {
          // 有jan，maker 权限
          if (columnIndex === 4) {
            if (rowIndex >= state.tableData.length - 4 && state.isNeedTotal) {
              return [1, 4]
            }
          }
          if (columnIndex === 5 || columnIndex === 6 || columnIndex === 7) {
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
      } else if (state.market === 'rakuten') {
        if (getAllAuthEnt('HotItemJanMaker')) {
          // 有jan，maker 权限
          if (columnIndex === 3) {
            if (rowIndex >= state.tableData.length - 4 && state.isNeedTotal) {
              return [1, 3]
            }
          }
          if (columnIndex === 4 || columnIndex === 5) {
            if (rowIndex >= state.tableData.length - 4 && state.isNeedTotal) {
              return [0, 0]
            }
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
    function goToInfo(param) {
      const params = {
        shop_title: param.shop_title,
        platform_shop_code: param.platform_shop_code
      }
      console.log(params)
      emit('callback', params)
    }
    function getAllAuthEnt(auth) {
      return store.getters['example/getAllAuthEnt'](auth)
    }
    function shopSuccess(checked) {
      state.tableData.forEach((item) => {
        if (checked.indexOf(item.platform_shop_code) > -1) {
          item.shop_noticed = 1
        }
      })
    }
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
    width: 100%;
    padding: 0px;
  }
}

.frame-title {
  :deep(.main) {
    width: calc(100% - 30px);
    margin: 0 15px !important;
  }
}
.search-condition {
  height: 150px;
  display: flex;
  flex-flow: column;
  align-items: flex-start;
  justify-content: flex-start;
  .title {
    margin: 4px 0;
    display: inline-block;
    width: 100%;
    text-align: center;
    color: rgba(0, 0, 0, 0.4);
    font-size: 12px;
    font-weight: 700;
  }
  .keyWord {
    height: 34px;
    margin-top: 20px;
    display: flex;
    flex-flow: row nowrap;
    align-items: center;
    justify-content: flex-start;
    width: 100%;
    .el-input {
      min-width: 285px;
      margin-right: 30px;
    }
  }
  .search-key {
    display: inline-block;
    padding: 6px 12px 7px 12px;
    font-weight: normal;
    text-align: center;
    vertical-align: middle;
    touch-action: manipulation;
    cursor: pointer;
    background-image: none;
    border: 1px solid transparent;
    white-space: nowrap;
    padding: 6px 12px;
    font-size: 14px;
    line-height: 1.42857;
    border-radius: 4px;
    background: #f0f0f0;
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

.category {
  display: flex;
  flex-flow: row nowrap;
  align-items: center;
  justify-content: flex-start;
  .question-mark {
    display: inline-block;
    width: 19px;
    height: 22px;
    margin: 0 2px;
    background: url(src/assets/img/question-mark.png) no-repeat;
    cursor: pointer;
    vertical-align: middle;
  }
  .text-black {
    margin-left: 400px;
  }
}
</style>
