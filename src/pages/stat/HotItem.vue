<template>
  <div id="hot-item">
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
        @callback="searchData"
      ></CategoryList>
      <ChartFrame
        v-if="!loading"
        :chartId="chartId"
        @resize="resize"
        @download="getData"
        :collapse="true"
      >
        <template #title>
          <font-awesome-icon :icon="['fas', 'th-list']" class="b-mr-10" />
          {{
            condition.show_type === 'sales'
              ? $t('$stat_sale_top')
              : $t('$stat_sale_top_num')
          }}
        </template>
        <template #content>
          <NTable
            border
            :tableName="tableName"
            :tableData="tableData"
            :arraySpanMethod="arraySpanMethod"
            :cell-style="cellStyle"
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

import CategoryList from './component/CategoryList'
import Scatter from './component/Scatter.vue'
import Total from './component/Total.vue'
import AddItemDialogVue from './component/addItemDialog.vue'
import AddShopDialogVue from './component/addShopDialog.vue'

import { getTrendData, _handleParams } from '@/api/stat'
import { $t } from '@/boot/i18n'
import ChartFrame from '@/components/ChartFrame'
import JanDialog from '@/components/JanDialog.vue'
import MakerDialog from '@/components/MakerDialog.vue'
import NTable from '@/components/NTable'
import ResultFrame from '@/components/ResultFrame'
import Tooltip from '@/components/Tooltip.vue'
import store from '@/store/index.js'
import { isAmazonSelfShop } from '@/util'
import { formatHeaderLabel } from '@/util/date'
import { NDownLoad } from '@/util/download'
import { statScatterOption } from '@/util/echartsOption'
import { numFormat } from '@/util/numFormat'
export default {
  name: 'HotItem',
  components: {
    ResultFrame,
    ChartFrame,
    NTable,
    JanDialog,
    MakerDialog,
    Scatter,
    Total,
    CategoryList
  },
  props: ['condition'],
  setup(prop, { emit }) {
    const route = useRouter()
    const state = reactive({
      amazonList: 0,
      makerObj: {},
      market: route.currentRoute.value.query?.Cpage || 'rakuten',
      lineCompareOption: null,
      showcharts: false,
      tableData: [],
      tableName: [],
      categoryNum: [],
      noShopItemNum: 0,
      loading: false,
      resultList: [],
      isNeedTotal: true,
      isShow: true
    })

    function initResultList() {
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
          value: '-',
          span: 4,
          msg: $t('$hotShop_index2')
        },
        {
          title:
            $t('$stat_item_top300', { value: isDouble ? 300 : 150 }) +
            (prop.condition.show_type === 'sales'
              ? $t('$stat_k_money_unit')
              : $t('$stat_k_mum_unit')),
          value: '-',
          span: 4
        },
        { title: $t('$stat_share'), value: '-', span: 4 },
        { title: $t('$stat_shop_num'), value: '-', span: 4, msg: $t('$hotShop_index2')},
        { title: $t('$stat_item_number'), value: '-', span: 4, msg: $t('$hotShop_index2')},
        { title: $t('$stat_avg_price'), value: '-', span: 4, msg: $t('$hotShop_index2')}
      ]
    }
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
      state.noShopItemNum = 0
      initResultList()
      state.loading = true
      getTrendData(formatter(downloadType))
        .then((res) => {
          if (res.data.code === 20000) {
            state.categoryNum = res.data.data.summary?.category_num || []
            state.noShopItemNum = res.data.data.summary?.no_shop_item_num || 0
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
            if (
              res.data.data.list.length > 0 ||
              res.data.data.append_list.length > 0
            ) {
              formatterData(res.data.data)
              formatterTableName(res.data.data.dates)
            }

            // scroll
            document
              .getElementById('hot-item')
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
                <div class="table-column line-clamp-4">
                  <span style="margin-left: 20px;" title={scope.title}>
                    {scope.title}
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
              let addItem = ''
              if (state.market !== 'amazon') {
                addItem = (
                  <AddItemDialogVue
                    iconLeft="fas fa-plus-circle"
                    label={$t('$stat_add_item_analysis')}
                    checked={[{ unique_item_code: scope.unique_item_code }]}
                    key={scope.platform_shop_code}
                    onAddSuccess={() => getData()}
                  ></AddItemDialogVue>
                )
              }

              return (
                <div style="display:flex;flex-flow: column; alige-item: flex-start;justify-content:flex-start;">
                  <div style="display:flex;flex-flow: row nowrap; alige-item: flex-start;justify-content:flex-start;">
                    <img src={scope.item_image} width="60" height="60" />
                    <a
                      style="margin-left: 20px;flex:1;width:0;"
                      class="shop-hover-underline line-clamp-4"
                      target="_blank"
                      title={scope.title}
                      href={scope.item_url}
                    >
                      {' '}
                      {scope.title}
                    </a>
                  </div>
                  <div class="item-btn">{addItem}</div>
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
              if (isAmazonSelfShop(scope.platform_shop_code)) {
                // 是否是amazon自营
                return (
                  <div class="maker-table">
                    <a
                      target="_blank"
                      href={scope.shop_url}
                      class="shop-hover-underline"
                      v-html={scope.shop_title}
                    ></a>
                    {state.isShow && scope.shop_title ? (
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
                if (scope.shop_noticed > 0) {
                  // 已追击
                  return (
                    <div class="maker-table">
                      <i class="fas fa-star super-star"></i>
                      <a
                        target="_blank"
                        href={scope.shop_url}
                        class="shop-hover-underline"
                        v-html={scope.shop_title}
                      ></a>
                      {state.isShow && scope.shop_title ? (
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
                  if (scope.shop_noticeable > 0) {
                    return (
                      <div class="maker-table">
                        <a
                          target="_blank"
                          href={scope.shop_url}
                          class="shop-hover-underline"
                          v-html={scope.shop_title}
                        ></a>
                        {state.isShow && scope.shop_title ? (
                          <span
                            class="add-btn"
                            onClick={() => goToInfo(scope)}
                            style="margin-bottom: 5px;"
                          >
                            <i
                              class="far fa-chart-bar"
                              style="margin-right: 10px"
                            ></i>
                            {$t('$stat_info')}
                          </span>
                        ) : (
                          ''
                        )}
                        <div>
                          {scope.shop_title ? (
                            <AddShopDialogVue
                              iconLeft="fas fa-plus-circle"
                              label={$t('$hotShop_table5')}
                              checked={[
                                { platform_shop_code: scope.platform_shop_code }
                              ]}
                              key={scope.platform_shop_code}
                              onAddSuccess={($event) => shopSuccess($event)}
                            ></AddShopDialogVue>
                          ) : (
                            ''
                          )}
                        </div>
                      </div>
                    )
                  } else {
                    return (
                      <div class="maker-table">
                        <a
                          target="_blank"
                          href={scope.shop_url}
                          class="shop-hover-underline"
                          v-html={scope.shop_title}
                        ></a>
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
                          <AddShopDialogVue
                            iconLeft="fas fa-plus-circle"
                            label={$t('$hotShop_table5')}
                            disabled={true}
                            checked={[
                              { platform_shop_code: scope.platform_shop_code }
                            ]}
                            key={scope.platform_shop_code}
                            onAddSuccess={($event) => shopSuccess($event)}
                          ></AddShopDialogVue>
                          <Tooltip msg={$t('$hotShop_table22')}></Tooltip>
                        </p>
                      </div>
                    )
                  }
                }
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
            return (
              <div>
                <span>{scope.jan}</span>
              </div>
            )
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
          label: $t('$stat_sale_first_month'),
          width: 120,
          prop: 'first_date',
          render(h, scope) {
            return <div>{scope.first_date}</div>
          }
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
      if (state.market === 'amazon') {
        const arr1 = cloneDeep(arr)
        addBrandAnalysisColumn(arr1)
        state.tableName = arr1
      } else {
        const arr1 = cloneDeep(arr)
        arr1.splice(1, 1)
        arr1.splice(5, 1)
        addBrandAnalysisColumn(arr1)

        state.tableName = arr1
      }
    }

    function formatterData(data) {
      let arr = []
      state.amazonList = 0
      if (data?.list?.length > 0) {
        arr = arr.concat(data?.list)
      }
      if (state.market === 'amazon' && data?.append_list?.length > 0) {
        state.amazonList = data?.append_list?.length
        arr = arr.concat(data?.append_list)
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
          brand_name_amazon: item.info.brand_name_amazon,
          first_date: item.info.first_date
        }
        item.trend.push(item.total)
        item.trend.forEach((item, index) => {
          obj['date' + index] = item
        })
        state.tableData.push(obj)
      })
      getCharts(arr)
      if (state.market === 'amazon' && data?.append_list?.length > 0) {
        state.tableData.splice(arr.length - state.amazonList, 0, {
          index: $t('$asin_no_shop_item', {
            value: state.amazonList,
            value1: state.noShopItemNum
          })
        })
      }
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
          brand_name:
            prop.condition.show_type === 'sales'
              ? $t('$stat_sales_price')
              : $t('$stat_sales_num_price'),
          maker_title: $t('$stat_all'),
          jan:
            prop.condition.show_type === 'sales'
              ? $t('$stat_sales_price')
              : $t('$stat_sales_num_price'),
          asin: '',
          first_date:
            prop.condition.show_type === 'sales'
              ? $t('$stat_sales_price')
              : $t('$stat_sales_num_price')
        }
        const obj1 = {
          index: item.index,
          item_img: '',
          title: item.title,
          brand_name: $t('$stat_avg_price'),
          maker_title: $t('$stat_all'),
          jan: $t('$stat_avg_price'),
          asin: '',
          first_date: $t('$stat_avg_price')
        }
        const obj2 = {
          index: item.index,
          item_img: '',
          title: item.title,
          brand_name: $t('$stat_sale_share'),
          maker_title: $t('$stat_all'),
          jan: $t('$stat_sale_share'),
          asin: '',
          first_date: $t('$stat_sale_share')
        }
        item.trend.push(item.total)
        item.trend.forEach((item, index) => {
          obj['date' + index] = item
          obj1['date' + index] = item
          obj2['date' + index] = item
        })
        state.tableData.push(obj, obj1, obj2)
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
        maker_id: prop.condition?.maker_id, // maker ID from search-maker
        price_start: prop.condition?.price_start,
        price_end: prop.condition?.price_end,
        age: prop.condition?.age, // 年龄
        gender: prop.condition?.gender, // 性别
        segment_type: 'item',
        show_type: prop.condition.show_type,
        sort_type: prop.condition.sort_type,
        item_keyword: prop.condition?.keyword?.key,
        dl_type: download, // 下载方式
        tagInfo: prop.condition?.tagInfo, // タグ情報
        tag_id: prop.condition?.tag_id, // タグID
        tag_group_id: prop.condition?.tag_group_id, // タググループID
        brand_id: prop.condition?.brand_id, // ブランドID
        brand_title: prop.condition?.brand_title // ブランド名
      }
    }
    function arraySpanMethod({ row, column, rowIndex, columnIndex }) {
      if (state.market === 'amazon') {
        // ent版亚马逊
        if (
          columnIndex === 0 ||
          columnIndex === 3 ||
          (getHotItemJanMakerAuth() ? columnIndex > 7 : columnIndex > 5)
        ) {
          if (
            rowIndex === state.tableData.length - 12 - state.amazonList - 1 &&
            columnIndex === 0 &&
            state.amazonList > 0
          ) {
            return [1, 4]
          }
          if (
            rowIndex === state.tableData.length - 12 - state.amazonList - 1 &&
            columnIndex !== 0 &&
            state.amazonList > 0
          ) {
            return [0, 0]
          }
          if (
            state.isNeedTotal &&
            rowIndex >= state.tableData.length - 12 &&
            (rowIndex - (state.tableData.length - 12)) % 3 === 0
          ) {
            return [3, 1]
          } else if (
            state.isNeedTotal &&
            rowIndex >= state.tableData.length - 12 &&
            (rowIndex - (state.tableData.length - 12)) % 3 !== 0
          ) {
            return [0, 0]
          }
        }
        if (columnIndex === 1) {
          if (
            rowIndex === state.tableData.length - 12 - state.amazonList - 1 &&
            state.amazonList > 0
          ) {
            return [0, 0]
          }
          if (
            rowIndex >= state.tableData.length - 12 &&
            state.isNeedTotal &&
            (rowIndex - (state.tableData.length - 12)) % 3 === 0
          ) {
            return [3, 2]
          } else if (
            state.isNeedTotal &&
            rowIndex >= state.tableData.length - 12 &&
            (rowIndex - (state.tableData.length - 12)) % 3 !== 0
          ) {
            return [0, 0]
          }
        }
        if (columnIndex === 2) {
          if (
            rowIndex === state.tableData.length - 12 - state.amazonList - 1 &&
            state.amazonList > 0
          ) {
            return [0, 0]
          }
          if (rowIndex >= state.tableData.length - 12 && state.isNeedTotal) {
            return [0, 0]
          }
        }
        if (getHotItemJanMakerAuth()) {
          // 有jan，maker 权限
          if (columnIndex === 4) {
            if (
              rowIndex === state.tableData.length - 12 - state.amazonList - 1 &&
              state.amazonList > 0
            ) {
              return [0, 0]
            }
            if (rowIndex >= state.tableData.length - 12 && state.isNeedTotal) {
              return [1, 4]
            }
          }
          if (columnIndex === 5 || columnIndex === 6 || columnIndex === 7) {
            if (
              rowIndex === state.tableData.length - 12 - state.amazonList - 1 &&
              state.amazonList > 0
            ) {
              return [0, 0]
            }
            if (rowIndex >= state.tableData.length - 12 && state.isNeedTotal) {
              return [0, 0]
            }
          }
        } else {
          if (columnIndex === 4) {
            if (
              rowIndex === state.tableData.length - 12 - state.amazonList - 1 &&
              state.amazonList > 0
            ) {
              return [0, 0]
            }
            if (rowIndex >= state.tableData.length - 12 && state.isNeedTotal) {
              return [1, 2]
            }
          }
          if (columnIndex === 5) {
            if (
              rowIndex === state.tableData.length - 12 - state.amazonList - 1 &&
              state.amazonList > 0
            ) {
              return [0, 0]
            }
            if (rowIndex >= state.tableData.length - 12 && state.isNeedTotal) {
              return [0, 0]
            }
          }
        }
      } else {
        if (
          columnIndex === 0 ||
          columnIndex === 1 ||
          columnIndex === 2 ||
          (getHotItemJanMakerAuth() ? columnIndex > 5 : columnIndex > 3)
        ) {
          if (
            state.isNeedTotal &&
            rowIndex >= state.tableData.length - 12 &&
            (rowIndex - (state.tableData.length - 12)) % 3 === 0
          ) {
            return [3, 1]
          } else if (
            state.isNeedTotal &&
            rowIndex >= state.tableData.length - 12 &&
            (rowIndex - (state.tableData.length - 12)) % 3 !== 0
          ) {
            return [0, 0]
          }
        }
        if (getHotItemJanMakerAuth()) {
          // 有jan，maker 权限
          if (columnIndex === 3) {
            if (rowIndex >= state.tableData.length - 12 && state.isNeedTotal) {
              return [1, 3]
            }
          }
          if (columnIndex === 4 || columnIndex === 5) {
            if (rowIndex >= state.tableData.length - 12 && state.isNeedTotal) {
              return [0, 0]
            }
          }
        }
      }
    }
    function cellStyle({ row, column, rowIndex, columnIndex }) {
      if (state.market === 'amazon' && state.amazonList > 0) {
        if (rowIndex === state.tableData.length - 12 - state.amazonList - 1) {
          return {
            textAlign: 'left',
            padding: '0 0 0 20px',
            fontWeight: 'bold',
            height: '30px'
          }
        }
        if (
          rowIndex >= state.tableData.length - 12 - state.amazonList &&
          rowIndex < state.tableData.length - 12 &&
          state.isNeedTotal
        ) {
          return {
            background: 'rgb(217,236,255)'
          }
        }
      }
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
    function goToInfo(param) {
      const params = {
        shop_title: param.shop_title,
        platform_shop_code: param.platform_shop_code
      }
      emit('callback', params)
    }
    function getAllAuth(auth) {
      return store.getters['example/getAllAuth'](auth)
    }
    function shopSuccess(checked) {
      state.tableData.forEach((item) => {
        if (checked.indexOf(item.platform_shop_code) > -1) {
          item.shop_noticed = 1
        }
      })
    }
    function searchData(cidPath) {
      const params = {
        cid_path: cidPath
      }
      emit('refresh', params)
    }

    function getHotItemJanMakerAuth() {
      return true
    }

    // ブランド分析の権限がある場合にカラムを表示
    function addBrandAnalysisColumn(arr) {
      const spliceIndex =
        state.market === 'amazon' || state.market === 'amazontree' ? 7 : 5
      if (
        (state.market === 'rakuten' &&
          getAllAuth('StatEntRakutenBrandAnalysis')) ||
        (state.market === 'yahoo' && getAllAuth('StatEntYahooBrandAnalysis')) ||
        (state.market === 'amazon' &&
          getAllAuth('StatEntAmazonBrandAnalysis')) ||
        (state.market === 'amazontree' &&
          getAllAuth('StatEntAmazonBrandAnalysis'))
      ) {
        arr.splice(spliceIndex, 0, {
          label: $t('$stat_brand_title'),
          width: 180,
          render(h, scope) {
            return (
              <div>
                <span>{scope.brand_name}</span>
              </div>
            )
          }
        })
      }
    }

    return {
      ...toRefs(state),
      janRef,
      makerRef,
      arraySpanMethod,
      getData,
      searchData,
      cellStyle,
      getHotItemJanMakerAuth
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

.search-condition {
  align-items: flex-start;
  display: flex;
  flex-flow: column;
  height: 150px;
  justify-content: flex-start;

  .title {
    color: rgb(0 0 0 / 40%);
    display: inline-block;
    font-size: 12px;
    font-weight: 700;
    margin: 4px 0;
    text-align: center;
    width: 100%;
  }

  .keyWord {
    align-items: center;
    display: flex;
    flex-flow: row nowrap;
    height: 34px;
    justify-content: flex-start;
    margin-top: 20px;
    width: 100%;

    .el-input {
      margin-right: 30px;
      min-width: 285px;
    }
  }

  .search-key {
    background: #f0f0f0;
    background-image: none;
    border: 1px solid transparent;
    border-radius: 4px;
    cursor: pointer;
    display: inline-block;
    font-size: 14px;
    font-weight: normal;
    line-height: 1.4286;
    padding: 6px 12px 7px;
    padding: 6px 12px;
    text-align: center;
    touch-action: manipulation;
    vertical-align: middle;
    white-space: nowrap;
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
