<template>
  <div class="mainBox">
    <div class="frame-title">
      <ConditionFrame icon="fas fa-sliders-h">
        <el-row>
          <el-col :span="3" style="min-width: 150px">
            <div class="search-condition">
              <span class="title">{{ $t('$trend_index16') }}</span>
              <DateRange
                :vertical="true"
                v-model:startMonth="dateStart"
                v-model:endMonth="dateEnd"
                :monthArr="monthOption"
              />
            </div>
          </el-col>
          <el-col :span="3" style="min-width: 150px">
            <NStatSelect
              class="select-sales"
              :title="$t('$stat_show_unit')"
              size="2"
              v-model="showType"
              :dataList="showList"
              Id="showListId"
            ></NStatSelect>
          </el-col>
        </el-row>
        <div class="btn">
          <span @click="getData('')">{{ $t('$stat_search') }}</span>
        </div>
      </ConditionFrame>
    </div>
    <ResultFrame>
      <!-- <CategoryList :categoryNum="categoryNum" class="stat-chartFrame"></CategoryList> -->
      <div>
        <el-row v-if="tableData.length > 0">
          <el-col :span="6" v-for="(item, index) in resultList" :key="index">
            <Total :title="item.title" :value="item.value"></Total>
          </el-col>
        </el-row>
      </div>
      <ChartFrame :chartId="chartId" @resize="resize" :collapse="true">
        <template #title>
          <q-icon
            name="fa fa-fw aj_panel-header-icon-primary fa-th-list"
          ></q-icon>
          {{ tableTitle }}
        </template>
        <template #btns>
          <div
            v-if="!getAllAuthPro('CsvDownloadForbidden')"
            class="margin-right20 down-right"
          >
            <NormalBtn
              class="btn margin-right20"
              label="XLS DL"
              iconLeft="fas fa-download"
              @click.stop="getData('xls')"
            ></NormalBtn>
            <NormalBtn
              class="btn margin-right20"
              label="CSV DL"
              iconLeft="fas fa-download"
              @click.stop="getData('csv')"
            ></NormalBtn>
            <addShopDialogVue
              :label="$t('$track')"
              iconLeft="fa fa-search"
              :checked="checked"
              @addSuccess="getData()"
            ></addShopDialogVue>
          </div>
        </template>
        <template #content>
          <NTable
            v-if="tableData.length > 0"
            ref="tableRef"
            border
            :tableName="tableName"
            :tableData="tableData"
            @checkSelect="checkSelect"
          ></NTable>
          <div v-else style="padding: 10px 0px 10px 10px; text-align: center">
            {{ $t('$stat_no_data') }}
          </div>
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

import { dayjs, ElMessage } from 'element-plus'

import { getDateRange, getScaleData } from 'src/api/stat'
import { $t } from 'src/boot/i18n'
import store from 'src/store/index.js'
import { getMonthsInRange } from 'src/util/date.js'
import { NDownLoad } from 'src/util/download'
import { numFormat } from 'src/util/numFormat'

import ChartFrame from 'src/components/ChartFrame.vue'
import ConditionFrame from 'src/components/ConditionFrame.vue'
import DateRange from 'src/components/DateRange'
import NStatSelect from 'src/components/NStatSelect.vue'
import NTable from 'src/components/NTable.vue'
import NormalBtn from 'src/components/NormalBtn'
import ResultFrame from 'src/components/ResultFrame'
import Tooltip from 'src/components/Tooltip.vue'

import Total from './component/Total.vue'
import addShopDialogVue from './component/addShopDialog.vue'
export default {
  name: 'SimpleHotItem',
  components: {
    DateRange,
    ConditionFrame,
    NTable,
    ChartFrame,
    NStatSelect,
    Total,
    ResultFrame,
    NormalBtn,
    addShopDialogVue
  },
  props: ['condition'],
  setup(prop, { emit }) {
    const route = useRouter()
    const state = reactive({
      dateStart: '',
      canSelect: 0,
      tableTitle: '',
      dateEnd: '',
      showType: 'sales',
      showList: [
        { value: 'sales', label: $t('$stat_sale') },
        { value: 'num', label: $t('$stat_sale_num') }
      ],
      resultList: [],
      monthOption: [],
      tableName: [],
      tableData: [],
      checked: [],
      market: route.currentRoute.value.query?.Cpage || 'rakuten'
    })
    state.tableName = [
      // 顺位 asin 商品名 店铺名 价格 销售额 销售量 销售额占比 销售量占比 评价数 评分 选择
      {
        label: $t('$stat_rank'),
        width: 60,
        fixed: true,
        prop: 'index'
      },
      {
        label: $t('$stat_ASIN'),
        width: 120,
        fixed: true,
        fitColumn: true,
        prop: 'asin'
      },
      {
        label: $t('$stat_item_name'),
        width: 'auto',
        fixed: true,
        minWidth: 250,
        render(h, scope) {
          return (
            <div style="display:flex;flex-flow: column; alige-item: flex-start;justify-content:flex-start;">
              <div style="display:flex;flex-flow: row nowarp; alige-item: flex-start;justify-content:flex-start;">
                <img src={scope.item_image} width="60" height="60" />
                <a
                  style="margin-left: 20px;flex:1;width:0;"
                  target="_blank"
                  href={scope.item_url}
                  title={scope?.title?.length > 100 ? scope.title : ''}
                >
                  {' '}
                  {scope?.title?.length > 100
                    ? scope?.title?.substring(0, 100) + '...'
                    : scope.title}
                </a>
              </div>
            </div>
          )
        }
      },
      {
        label: $t('$shopName'),
        width: 180,
        render(h, scope) {
          return (
            <div class="maker-table">
              <a
                target="_blank"
                href={scope.shop_url}
                title={scope?.shop_title?.length > 100 ? scope.shop_title : ''}
              >
                {' '}
                {scope?.shop_title?.length > 100
                  ? scope?.shop_title?.substring(0, 100) + '...'
                  : scope.shop_title}
              </a>
            </div>
          )
        }
      },
      {
        label: $t('$trend_index9'),
        width: 100,
        prop: 'price',
        fitColumn: true
      },
      {
        label: $t('$trend_table4'),
        width: 140,
        fitColumn: true,
        prop: 'sales',
        headerRender(h, scope) {
          return (
            <div>
              <span>{$t('$trend_table4')}</span>
              <Tooltip msg={$t('$stat_sales_tootip')}></Tooltip>
            </div>
          )
        }
      },
      {
        label: $t('$stat_sales_num_price'),
        width: 100,
        prop: 'num',
        fitColumn: true
      },
      {
        label: $t('$stat_sales_share'),
        width: 120,
        fitColumn: true,
        prop: 'sales_share'
      },
      {
        label: $t('$stat_num_share'),
        width: 120,
        fitColumn: true,
        prop: 'num_share'
      },
      {
        width: 60,
        prop: 'review_num',
        fitColumn: true,
        headerRender(h, scope) {
          return (
            <div class="flex-column">
              <span>{$t('$stat_review_num1')}</span>
              <span>{$t('$stat_review_num2')}</span>
            </div>
          )
        }
      },
      {
        width: 50,
        prop: 'review_rate',
        fitColumn: true,
        headerRender(h, scope) {
          return (
            <div class="flex-column">
              <span>{$t('$stat_product')}</span>
              <span>{$t('$stat_review_rate')}</span>
            </div>
          )
        }
      },
      {
        type: 'selection',
        width: 200,
        fitColumn: true,
        fixed: 'right',
        render(h, scope) {
          if (scope.shop_noticeable > 0) {
            // 可追击
            if (scope.shop_noticed > 0) {
              // 已追击
              return (
                <div>
                  <span
                    onClick={() => goToShop(scope.platform_shop_code)}
                    class="shop-hover-underline"
                  >
                    {$t('$hotShop_table20')}
                  </span>
                </div>
              )
            } else {
              // 还未追击
              return (
                <div style="display:flex; flex-flow: row nowrap;align-item:center;">
                  <input
                    type="checkbox"
                    checked={scope.shop_is_noticed}
                    onChange={() => goToInfo(scope)}
                  ></input>
                  <span>{$t('$stat_shopAnalysis')}</span>
                </div>
              )
            }
          } else {
            // 不可追击
            return (
              <div style="display:flex; flex-flow: row nowrap;align-item:center;overflow:hidden;">
                <input type="checkbox" disabled={true}></input>
                <span>{$t('$stat_shopAnalysis')}</span>
                <Tooltip msg={$t('$stat_shopAnalysis_tootip')}></Tooltip>
              </div>
            )
          }
        }
      }
    ]
    if (
      state.market === 'amazon' &&
      !(
        getAllAuthPro('Version20150605') ||
        getAllAuthPro('AmazonCategorySearch')
      )
    ) {
      state.tableName.splice(7, 2)
    }
    if (state.market !== 'amazon') {
      state.tableName.splice(1, 1)
      if (
        state.market === 'rakuten' &&
        !(getAllAuthPro('Version20150605') || getAllAuthPro('CategorySearch'))
      ) {
        state.tableName.splice(6, 2)
      }
      if (
        state.market === 'yahoo' &&
        !(
          getAllAuthPro('Version20150605') ||
          getAllAuthPro('YahooCategorySearch')
        )
      ) {
        state.tableName.splice(6, 2)
      }
    }
    function getDate() {
      getDateRange({
        market: state.market === 'amazon' ? 'amazontree' : state.market
      }).then((res) => {
        if (res.data.code === 20000) {
          state.dateStart =
            new Date(res.data.data.endMonth).getFullYear() +
            (new Date(res.data.data.endMonth).getMonth() - 1 >= 10
              ? '-' + new Date(res.data.data.endMonth).getMonth()
              : '-0' + new Date(res.data.data.endMonth).getMonth())
          state.dateEnd = dayjs(res.data.data.endMonth).format('YYYY-MM')
          state.monthOption = getMonthsInRange(
            res.data.data.startMonth,
            res.data.data.endMonth
          )

          const query = route.currentRoute.value.query
          if (query?.date_start) {
            state.dateStart = query.date_start
          }
          if (query?.date_end) {
            state.dateEnd = query.date_end
          }
          getData()
        } else {
          ElMessage.error(res.data.message)
        }
      })
    }
    function goToShop(code) {
      route.push({
        name: 'shopList',
        query: {
          Cpage: state.market,
          platform_shop_code: encodeURIComponent(code)
        }
      })
    }
    function getData(downloadType) {
      if (downloadType) {
        NDownLoad(formatter(downloadType), '/stat/get-scale-data', downloadType)
        return
      }
      state.tableData = []
      state.checked = []
      getScaleData(formatter(downloadType)).then((res) => {
        if (res.data.code === 20000) {
          if (res.data.data.list?.length > 0) {
            formatterData(res.data.data)
          }
          if (getAllAuthPro('StatSimpleController')) {
            // 判断权限
            state.resultList = [
              {
                title:
                  state.showType === 'sales'
                    ? $t('$stat_item_top100_sales')
                    : $t('$stat_item_top100_num'),
                value: 0
              },
              { title: $t('$stat_top100_price'), value: 0 }
            ]
            state.tableTitle = $t('$stat_item_table_simple')
            state.resultList[0].value = res.data.data.summary.top_total
              ? numFormat(res.data.data.summary.top_total / 1000)
              : 0
            state.resultList[1].value = res.data.data.summary.avg_price
              ? numFormat(res.data.data.summary.avg_price)
              : 0
          } else {
            state.resultList = [
              {
                title:
                  state.showType === 'sales'
                    ? $t('$stat_category_total_sales')
                    : $t('$stat_category_total_num'),
                value: 0
              },
              {
                title:
                  state.showType === 'sales'
                    ? $t('$stat_item_top100_sales')
                    : $t('$stat_item_top100_num'),
                value: 0
              },
              { title: $t('$stat_share'), value: 0 },
              { title: $t('$stat_average_price'), value: 0 }
            ]
            state.tableTitle = $t('$stat_item_table_stat')
            state.resultList[0].value = res.data.data.summary.condition_total
              ? numFormat(res.data.data.summary.condition_total / 1000)
              : 0
            state.resultList[1].value = res.data.data.summary.top_total
              ? numFormat(res.data.data.summary.top_total / 1000)
              : 0
            state.resultList[2].value = res.data.data.summary.top_share
              ? numFormat(res.data.data.summary.top_share, 2) + '%'
              : '0%'
            state.resultList[3].value = res.data.data.summary.avg_price
              ? numFormat(res.data.data.summary.avg_price)
              : 0
          }
        } else {
          ElMessage.error(res.data.message)
        }
      })
    }
    function getAllAuthPro(auth) {
      return store.getters['example/getAllAuthPro'](auth)
    }
    function formatter(download) {
      return {
        market: state.market === 'amazon' ? 'amazontree' : state.market, // 市场
        product_type: 'pro',
        cid_path: prop.condition?.cid_path, // 类目id
        date_start: state.dateStart, // 开始日期
        date_end: state.dateEnd, // 结束日期
        segment_type: 'item',
        show_type: state.showType,
        tag_group_id: prop.condition?.tag_group_id,
        tag_id: prop.condition?.tag_id,
        sort_type: state.sortType,
        dl_type: download // 下载方式
      }
    }
    function formatterData(data) {
      state.canSelect = 0
      let arr = []
      if (data?.list?.length > 0) {
        arr = arr.concat(data?.list)
      }
      arr.forEach((item) => {
        const obj = {
          index: item.index,
          asin: item.info.asin,
          item_image: item.info.item_image,
          title: item.info.item_title,
          shop_title: item.info.shop_title,
          shop_url: item.info.shop_url,
          platform_shop_code: item.info.platform_shop_code,
          item_url: item.info.item_url,
          maker_title: item.info.maker_title,
          shop_noticeable: item.info.shop_noticeable,
          unique_item_code: item.info.unique_item_code,
          shop_noticed: item.info.shop_noticed,
          shop_is_noticed: false,
          price: numFormat(item.info.price),
          sales: numFormat(item.sales / 1000),
          num: numFormat(item.num),
          sales_share: item.sales_share
            ? numFormat(item.sales_share * 100, 2) + '%'
            : item.sales_share,
          num_share: item.num_share
            ? numFormat(item.num_share * 100, 2) + '%'
            : item.num_share,
          review_num: numFormat(item.info.review_num),
          review_rate: item.info.review_rate
        }
        if (item.shop_noticeable > 0 && item.shop_noticed < 1) {
          state.canSelect++
        }
        state.tableData.push(obj)
      })
    }
    const tableRef = ref(null)
    function checkSelect(param) {
      if (param.length > 0) {
        state.checked = []
        state.tableData.forEach((item) => {
          item.shop_is_noticed = 1
          if (item.shop_noticeable > 0 && item.shop_noticed < 1) {
            state.checked.push(item)
          }
        })
      } else {
        state.tableData.forEach((item) => {
          item.shop_is_noticed = 0
        })
        state.checked = []
      }
    }
    function goToInfo(param) {
      let flag = true
      state.checked.forEach((item, index) => {
        if (item.unique_item_code === param.unique_item_code) {
          flag = false
          state.checked.splice(index, 1)
          state.tableData.forEach((items) => {
            if (items.unique_item_code === param.unique_item_code) {
              items.shop_is_noticed = false
            }
          })
          if (state.checked.length < 1) {
            tableRef.value.clearSelection()
          }
        }
      })
      if (flag) {
        state.checked.push(param)
        if (state.checked.length === state.canSelect) {
          tableRef.value.toggleAllSelection()
        }
      }
    }
    return {
      ...toRefs(state),
      tableRef,
      getData,
      getDate,
      checkSelect,
      getAllAuthPro
    }
  }
}
</script>
<style lang="scss" scoped>
.search-condition {
  height: 150px;
  text-align: center;
  .title {
    margin: 4px 0;
    color: rgba(0, 0, 0, 0.4);
    font-size: 12px;
    font-weight: 700;
  }
}
.el-col {
  padding: 0 15px;
}
.btn {
  display: flex;
  flex-flow: row nowrap;
  align-items: center;
  justify-content: center;
  span {
    display: inline-block;
    height: 45px;
    padding: 9px 16px;
    cursor: pointer;
    font-size: 18px;
    color: #ffffff;
    font-weight: 600;
    background: #46b8da;
    border-radius: 6px;
    border: 1px solid #46b8da;
    margin-right: 20px;
  }
}
.down-right {
  display: flex;
  flex-flow: row nowrap;
  align-items: center;
  justify-content: flex-end;
}
.select-sales {
  min-height: 93px !important;
}
</style>
