<template>
  <div class="mainBox" v-show="!loading">
    <ResultFrame>
      <!-- <CategoryList :categoryNum="categoryNum" class="stat-chartFrame"></CategoryList> -->
      <div>
        <el-row>
          <el-col
            :span="item.col"
            v-for="(item, index) in resultList"
            :key="index"
          >
            <Total :title="item.title" :value="item.value"></Total>
          </el-col>
        </el-row>
      </div>
      <ChartFrame :chartId="chartId" @:collapse="true">
        <template #title>
          <font-awesome-icon :icon="['fas', 'th-list']" class="b-mr-10" />
          {{ tableTitle }}
        </template>
        <template #btns>
          <div
            v-if="!getAllAuthPro('CsvDownloadForbidden')"
            class="margin-right20 down-right"
          >
            <NButton colorType="white" class="btn" @click.stop="getData('xls')">
              <q-icon class="fas fa-download q-mr-xs"></q-icon>
              XLS DL
            </NButton>

            <NButton colorType="white" class="btn" @click.stop="getData('csv')">
              <q-icon class="fas fa-download q-mr-xs"></q-icon>
              CSV DL
            </NButton>
            <addShopDialogVue
              :label="$t('$track')"
              iconLeft="fas fa-plus-circle"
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
          <div v-else style="padding: 10px 0 10px 10px; text-align: center">
            {{ $t('$stat_no_data') }}
          </div>
        </template>
      </ChartFrame>
    </ResultFrame>
    <MakerDialog ref="makerRef" :markerObj="makerObj"></MakerDialog>
  </div>
</template>
<script>
import { computed, nextTick, reactive, ref, toRefs } from 'vue'
import { useRouter } from 'vue-router'

import { ElMessage } from 'element-plus'

import { getNoticeInfo, getMarketingNoticeInfo } from 'src/api/shop'
import { getScaleData, _handleParams } from 'src/api/stat'
import { $t } from 'src/boot/i18n'
import store from 'src/store/index.js'
import { isAmazonSelfShop } from 'src/util'
import { NDownLoad } from 'src/util/download'
import { numFormat } from 'src/util/numFormat'

import ChartFrame from 'src/components/ChartFrame.vue'
import NButton from 'src/components/NButton'
import NTable from 'src/components/NTable.vue'
import ResultFrame from 'src/components/ResultFrame'
import Tooltip from 'src/components/Tooltip.vue'

import Total from './component/Total.vue'
import addShopDialogVue from './component/addShopDialog.vue'
export default {
  name: 'SimpleHotItem',
  components: {
    NTable,
    ChartFrame,
    Total,
    ResultFrame,
    NButton,
    addShopDialogVue
  },
  props: ['condition'],
  setup(prop, { emit }) {
    const route = useRouter()
    const state = reactive({
      canSelect: 0,
      loading: true,
      resultList: [],
      tableName: [],
      tableData: [],
      checked: [],
      noticeNum: 0,
      totalNum: 0,
      marketNum: 0,
      marketTotal: 0,
      market: route.currentRoute.value.query?.Cpage || 'rakuten'
    })
    function getShopNotice() {
      getNoticeInfo({
        market: prop.market
          ? prop.market
          : route.currentRoute.value.query?.Cpage
          ? route.currentRoute.value.query?.Cpage
          : 'rakuten'
      }).then((res) => {
        if (res.data.code === 20000) {
          state.noticeNum = res.data.data.notice_shop_count
          state.totalNum = res.data.data.notice_shop_limit
        }
      })
    }
    function getMarketingNotice() {
      getMarketingNoticeInfo({
        market: prop.market
          ? prop.market
          : route.currentRoute.value.query?.Cpage
          ? route.currentRoute.value.query?.Cpage
          : 'rakuten'
      }).then((res) => {
        if (res.data.code === 20000) {
          state.marketNum = res.data.data.notice_shop_count
          state.marketTotal = res.data.data.notice_shop_limit
        }
      })
    }
    function getNum() {
      getShopNotice()
      getMarketingNotice()
    }

    if (
      getAllAuthPro('ShopController') &&
      (state.market === 'rakuten'
        ? !getAllAuthPro('ShopInvisible')
        : state.market === 'yahoo'
        ? !getAllAuthPro('YahooShopInvisible')
        : !getAllAuthPro('AmazonShopInvisible'))
    ) {
      getNum()
    }
    function getTableName() {
      state.tableName = [
        // 顺位 asin 商品名 店铺名 价格 平均价格 销售额 销售量 销售额占比 销售量占比 评价数 评分 选择

        {
          label: $t('$hotShop_table2'),
          width: 40,
          prop: 'index'
        },
        {
          label: $t('$stat_ASIN'),
          width: 100,
          fitColumn: true,
          prop: 'asin'
        },
        {
          label: $t('$stat_item_name'),
          minWidth: 100,
          render(h, scope) {
            return (
              <div style="display:flex;flex-flow: column; alige-item: flex-start;justify-content:flex-start;">
                <div style="display:flex;flex-flow: row nowrap; alige-item: flex-start;justify-content:flex-start;">
                  <img src={scope.item_image} width="60" height="60" />
                  <a
                    style="margin-left: 20px;flex:1;width:0;"
                    class="shop-hover-underline line-clamp-4"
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
          width: 100,
          render(h, scope) {
            return (
              <div class="maker-table">
                <a
                  target="_blank"
                  class="shop-hover-underline"
                  href={scope.shop_url}
                  title={
                    scope?.shop_title?.length > 100 ? scope.shop_title : ''
                  }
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
          width: 50,
          prop: 'price',
          align: 'right',
          fitColumn: true,
          headerRender(h, scope) {
            return (
              <div>
                <span>{$t('$trend_index9')}</span>
                <Tooltip msg={$t('$stat_latest_price_tooltip')}></Tooltip>
              </div>
            )
          }
        },
        {
          label: $t('$hotShop_index11'),
          width: 50,
          prop: 'avg_price',
          align: 'right',
          fitColumn: true,
          headerRender(h, scope) {
            return (
              <div>
                <span>{$t('$hotShop_index11')}</span>
                <Tooltip msg={$t('$stat_avg_price_tooltip')}></Tooltip>
              </div>
            )
          }
        },
        {
          label: $t('$trend_table4'),
          width: 90,
          align: 'right',
          fitColumn: true,
          prop: 'sales',
          headerRender(h, scope) {
            return (
              <div>
                <span>{$t('$trend_table4P1')}</span>
                <br />
                <span>{$t('$trend_table4P2')}</span>
                <Tooltip
                  msg={
                    state.market === 'rakuten'
                      ? $t('$stat_sales_tooltip')
                      : state.market === 'yahoo'
                      ? $t('$shop_detail_5')
                      : $t('$shop_detail_amazon')
                  }
                ></Tooltip>
              </div>
            )
          }
        },
        {
          label: $t('$stat_sales_num_price'),
          headerRender(h, scope) {
            return (
              <div>
                <span>{$t('$stat_sales_num_priceP1')}</span>
                <br />
                <span>{$t('$stat_sales_num_priceP2')}</span>
              </div>
            )
          },
          width: 60,
          align: 'right',
          prop: 'num',
          fitColumn: true
        },
        {
          width: 70,
          align: 'right',
          fitColumn: true,
          prop: 'sales_share',
          headerRender(h, scope) {
            return (
              <div class="flex-column">
                <span>{$t('$sales')}</span>

                <span>{$t('$stat_share1')}</span>
              </div>
            )
          }
        },
        {
          width: 70,
          align: 'right',
          fitColumn: true,
          prop: 'num_share',
          headerRender(h, scope) {
            return (
              <div class="flex-column">
                <span>{$t('$trend_index11')}</span>

                <span>{$t('$stat_share1')}</span>
              </div>
            )
          }
        },
        {
          width: 60,
          prop: 'review_num',
          align: 'right',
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
          align: 'right',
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
          width: 120,
          render(h, scope) {
            if (isAmazonSelfShop(scope.platform_shop_code)) {
              // 是否是amazon自营
              return <div></div>
            } else {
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
                if (scope.shop_noticeable > 0) {
                  // 可追击
                  return (
                    <div>
                      <input
                        type="checkbox"
                        id={'input' + scope.index}
                        checked={scope.shop_is_noticed}
                        onChange={() => goToInfo(scope)}
                      ></input>
                      <label for={'input' + scope.index}>
                        {$t('$stat_shopAnalysis')}
                      </label>
                    </div>
                  )
                } else {
                  // 不可追击
                  return (
                    <div style="display:flex; flex-flow: row nowrap;align-items:center;overflow:hidden;">
                      <input type="checkbox" disabled={true}></input>
                      <span>{$t('$stat_shopAnalysis')}</span>
                      <Tooltip msg={$t('$stat_shopAnalysis_tooltip')}></Tooltip>
                    </div>
                  )
                }
              }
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
        state.tableName.splice(8, 2)
      }
      if (state.market !== 'amazon') {
        state.tableName.splice(1, 1)
        if (
          state.market === 'rakuten' &&
          !(getAllAuthPro('Version20150605') || getAllAuthPro('CategorySearch'))
        ) {
          state.tableName.splice(7, 2)
        }
        if (
          state.market === 'yahoo' &&
          !(
            getAllAuthPro('Version20150605') ||
            getAllAuthPro('YahooCategorySearch')
          )
        ) {
          state.tableName.splice(7, 2)
        }
      }
    }
    function getDate() {
      state.loading = true
      getData()
    }
    const tableTitle = computed(() => {
      if (getAllAuthPro('StatSimpleController')) {
        return $t('$stat_item_table_simple')
      } else {
        if (state.market === 'amazon' || state.market === 'amazontree') {
          return $t('$stat_item_table_stat1', {
            value: state.noticeNum,
            value1: state.totalNum
          })
        } else {
          return $t('$stat_item_table_stat', {
            value: state.noticeNum,
            value1: state.totalNum,
            value2: state.marketNum,
            value3: state.marketTotal
          })
        }
      }
    })
    function goToShop(code) {
      route.push({
        name: 'shopList',
        query: {
          Cpage: state.market,
          platform_shop_code: encodeURIComponent(code)
        }
      })
    }

    function initResultList() {
      if (getAllAuthPro('StatSimpleController')) {
        // 判断权限
        state.resultList = [
          {
            title:
              prop.condition.show_type === 'sales'
                ? $t('$stat_item_top100_sales')
                : $t('$stat_item_top100_num'),
            value: '-',
            col: 8
          },
          { title: $t('$stat_top100_price'), value: '-', col: 8 }
        ]
      } else {
        state.resultList = [
          {
            title:
              prop.condition.show_type === 'sales'
                ? $t('$stat_category_total_sales')
                : $t('$stat_category_total_num'),
            value: '-',
            col: 6
          },
          {
            title:
              prop.condition.show_type === 'sales'
                ? $t('$stat_item_top100_sales')
                : $t('$stat_item_top100_num'),
            value: '-',
            col: 6
          },
          { title: $t('$stat_share'), value: '-', col: 6 },
          { title: $t('$stat_average_price'), value: '-', col: 6 }
        ]
      }
    }

    function getData(downloadType) {
      if (downloadType) {
        let params = formatter(downloadType)
        params = _handleParams(params)
        NDownLoad(params, '/stat/get-scale-data', downloadType)
        return
      }
      state.loading = true
      state.checked = []
      state.tableData = []
      initResultList()
      getScaleData(formatter(downloadType))
        .then((res) => {
          if (res.data.code === 20000) {
            if (res.data.data.list?.length > 0) {
              formatterData(res.data.data)
              nextTick(() => {
                getTableName()
              })
            }
            if (getAllAuthPro('StatSimpleController')) {
              // 判断权限

              state.resultList[0].value =
                prop.condition.show_type === 'sales'
                  ? numFormat(res.data.data.summary.top_total / 1000)
                  : numFormat(res.data.data.summary.top_total)
              state.resultList[1].value = res.data.data.summary.avg_price
                ? numFormat(res.data.data.summary.avg_price)
                : '-'
            } else {
              state.resultList[0].value =
                prop.condition.show_type === 'sales'
                  ? numFormat(res.data.data.summary.condition_total / 1000)
                  : numFormat(res.data.data.summary.condition_total)
              state.resultList[1].value =
                prop.condition.show_type === 'sales'
                  ? numFormat(res.data.data.summary.top_total / 1000)
                  : numFormat(res.data.data.summary.top_total)
              state.resultList[2].value = res.data.data.summary.top_share
                ? numFormat(res.data.data.summary.top_share, 2) + '%'
                : '0%'
              state.resultList[3].value = res.data.data.summary.avg_price
                ? numFormat(res.data.data.summary.avg_price)
                : '-'
            }
          } else {
            state.tableData = []
            ElMessage.error(res.data.message)
          }
        })
        .finally(() => {
          state.loading = false
        })
    }
    function getAllAuthPro(auth) {
      return store.getters['example/getAllAuthPro'](auth)
    }
    function formatter(download) {
      return {
        ...prop.condition,
        market: state.market === 'amazon' ? 'amazontree' : state.market, // 市场
        product_type: 'pro',
        segment_type: 'item',
        tag_group_id: prop.condition?.tag_group_id,
        tag_id: prop.condition?.tag_id,
        sort_type: state.sortType,
        dl_type: download // 下载方式
      }
    }
    function formatterData(data) {
      state.tableData = []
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
          avg_price: numFormat(item.avg_price),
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
            ? numFormat(item.info.review_rate / 100, 2)
            : 0
        }
        if (
          item.info.shop_noticeable * 1 > 0 &&
          item.info.shop_noticed * 1 < 1
        ) {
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
          tableRef.value.clearSelection()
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
      getAllAuthPro,
      tableTitle
    }
  }
}
</script>
<style lang="scss" scoped>
.search-condition {
  height: 150px;
  text-align: center;

  .title {
    color: rgb(0 0 0 / 40%);
    font-size: 12px;
    font-weight: 700;
    margin: 4px 0;
  }
}

.el-col {
  padding: 0 15px;
}

.btn {
  align-items: center;
  display: flex;
  flex-flow: row nowrap;
  justify-content: center;
  margin-left: 3px;

  span {
    background: #46b8da;
    border: 1px solid #46b8da;
    border-radius: 6px;
    color: #fff;
    cursor: pointer;
    display: inline-block;
    font-size: 18px;
    font-weight: 600;
    height: 45px;
    margin-right: 20px;
    padding: 9px 16px;
  }
}

.down-right {
  align-items: center;
  display: flex;
  flex-flow: row nowrap;
  justify-content: flex-end;
}

.select-sales {
  min-height: 93px !important;
}
:deep(
    .el-table__body-wrapper .el-table-column--selection > .cell,
    .el-table__header-wrapper .el-table-column--selection > .cell
  ) {
  display: block;
  height: 100%;
}
</style>
