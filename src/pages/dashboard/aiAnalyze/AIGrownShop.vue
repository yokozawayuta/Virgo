<template>
  <div class="chart-table">
    <div class="chart-table-title">
      <span>
        <b>{{ $t('$dashboard_report_2') }}</b>
      </span>
      <span>
        {{ $t('$dashboard_date_type') }}:
        <span>{{ $t('$shop_detail_31') }}</span>
      </span>
      <span>
        {{ $t('$dashboard_type') }}:
        <span>{{ date_range }}</span>
      </span>
      <span>
        {{ $t('$market') }}:
        <span>{{ market.replace(market[0], market[0].toUpperCase()) }}</span>
      </span>
      <span v-if="market">
        {{ $t('$selectAlgorithm') }}:
        {{ getCalculationName(market, getDashboardDefaultValue(market)) }}
      </span>
    </div>
    <div class="chart-table-content">
      <div class="table-content table-content1" v-loading2="loading">
        <NTable
          border
          :tableName="tableName"
          :tableData="tableData"
          :defaultSort="defaultSort"
          class="table-main"
          @changeSort="changeSort($event)"
          :style="{ height: emptyReport ? '350px' : '100%' }"
          :cancelSticky="true"
          :cancelStickyScroller="true"
        >
          <template #empty>
            <span>{{ $t('$dashboard_noData') }}</span>
          </template>
        </NTable>
      </div>
      <div class="dashboard-pagination">
        <el-pagination
          background
          layout="prev, pager, next"
          :total="tableObj.totalNum"
          v-model:current-page="tableObj.curPage"
          :pageSize="tableObj.pageSize"
          class="b-justify-end"
        />
      </div>
    </div>
  </div>
  <!-- 成长要因 -->
  <el-dialog-v2
    :title="dialogTitle"
    modal-class="nint-dialog"
    v-model="showDialog"
    style="width: 800px"
    :append-to-body="true"
  >
    <div class="grown-info">
      <template v-for="(item, index) in breadCrumb" :key="index">
        <span class="split b-m5" v-if="index !== 0">></span>
        <span>
          {{ item.title }}
        </span>
      </template>
    </div>
    <NTable
      v-loading2="dialogLoading"
      border
      :tableName="dialogTableName"
      :tableData="dialogTableData"
      class="max-table2"
    ></NTable>

    <template #footer>
      <div class="grown-btn">
        <el-button @click="goToItemSearch">
          {{ $t('$dashboard_grow_title6') }}
        </el-button>
        <AddShopDialogVue
          class="is-add"
          v-if="isNoticed * 1 < 1"
          :label="$t('$track')"
          :checked="[{ platform_shop_code: dialogData.platform_shop_code }]"
          :key="dialogData.platform_shop_code"
          :market="market"
          @addSuccess="showDialog = false"
        ></AddShopDialogVue>
        <el-button class="is-add" v-else>
          {{ $t('$shop_search_37') }}
        </el-button>
        <span class="go-back" @click="showDialog = false">
          {{ $t('$dashboard_grow_title7') }}
        </span>
      </div>
    </template>
  </el-dialog-v2>
</template>
<script>
import { computed, reactive, toRefs, ref } from 'vue'

import { cloneDeep } from 'lodash'

import AddShopDialogVue from '../../stat/component/addShopDialog.vue'

import { getShopRiseDetail } from '@/api/dashboard'
import { $t } from '@/boot/i18n'
import NTable from '@/components/NTable.vue'
import {
  getCalculationName,
  getDashboardDefaultValue
} from '@/util/calculation.js'
import { numFormat } from '@/util/numFormat'

export default {
  components: { NTable, AddShopDialogVue },
  props: ['data', 'emptyReport'],
  setup(prop, { emit }) {
    const state = reactive({
      tableArr: [],
      tableData: [],
      isNoticed: false,
      tableName: [],
      dialogTableName: [
        {
          label: $t('$dashboard_info'),
          prop: 'info',
          width: '180'
        },
        {
          label: $t('$dashboard_strategy'),
          prop: 'data',
          align: 'left',
          minWidth: '180'
        }
      ],
      dialogDataArr: [
        { info: $t('$dashboard_grow_title'), data: '' },
        { info: $t('$item'), data: '' },
        { info: $t('$shop_list_31'), data: '' },
        { info: $t('$dashboard_price_change'), data: '' },
        { info: $t('$item') + $t('$point'), data: '' }
      ],
      dialogTableData: [],
      market: 'rakuten',
      compare_type: 'yoy',
      date_range: '',
      target_date: '',
      tableObj: {
        totalNum: 0,
        curPage: 1,
        pageSize: 10
      },
      showDialog: false,
      dialogTitle: '',
      dialogData: {
        shop_title: '',
        cid_path: ''
      },
      breadCrumb: [],
      dialogLoading: true
    })
    const defaultSort = ref({
      prop: 'rk',
      order: 'ascending'
    })
    state.tableArr = cloneDeep(prop.data.list)
    state.market = cloneDeep(prop?.data?.info?.market)
    state.dialogData.cid_path = cloneDeep(prop?.data?.info?.cid_path)
    state.date_range = cloneDeep(prop?.data?.info?.date_range)
    state.target_date = cloneDeep(prop?.data?.info?.target_date)
    state.compare_type = cloneDeep(prop?.data?.info?.compare_type)
    state.tableObj.totalNum = cloneDeep(prop?.data?.list).length
    state.tableData = computed(() => {
      let arr = cloneDeep(state.tableArr).splice(
        (state.tableObj.curPage - 1) * 10,
        10
      )
      arr = formatter(arr)
      return arr
    })
    function changeSort(info) {
      defaultSort.value.prop = info.prop
      defaultSort.value.order = info.order
      getData()
    }
    function getData() {
      state.tableArr = cloneDeep(prop.data.list).sort(
        sortBy(defaultSort.value.prop, defaultSort.value.order)
      )
    }
    function sortBy(prop, order) {
      if (order === 'descending') {
        // 降序
        return function (a, b) {
          return b[prop] - a[prop]
        }
      } else {
        return function (a, b) {
          return a[prop] - b[prop]
        }
      }
    }
    function formatter(data) {
      const arr = []
      data.forEach((item) => {
        item.sales = item.sales ? numFormat(item.sales / 1000) : ''
        item.sales_rise =
          item.sales_rise > 0
            ? '+' + numFormat(item.sales_rise / 1000)
            : numFormat(item.sales_rise / 1000)
        item.num = numFormat(item.num)
        item.sales_rise_rate =
          item.sales_rise_rate > 0
            ? '+' + numFormat(item.sales_rise_rate * 100, 2) + '%'
            : numFormat(item.sales_rise_rate * 100, 2) + '%'
        item.sales_share = numFormat(item.sales_share * 100, 2) + '%'
        item.sales_share_growth =
          numFormat(item.sales_share_growth * 100, 2) + '%'

        arr.push(item)
      })
      return arr
    }
    state.tableName = [
      {
        label: $t('$trend_index4'),
        prop: 'rk',
        sortable: prop.emptyReport ? '' : 'custom',
        minWidth: '50'
      },
      {
        label: $t('$shop_search_5'),
        prop: 'shop_title',
        align: 'center',
        minWidth: '100',
        render(h, scope) {
          if (scope.shop_url) {
            return h(
              <div class="table-title">
                <a target="_blank" href={scope.shop_url}>
                  {scope.shop_title}
                </a>
              </div>
            )
          } else {
            return h(
              <div class="table-title">
                <span>{scope.shop_title}</span>
              </div>
            )
          }
        }
      },
      {
        label: $t('$shop_detail_4'),
        prop: 'sales',
        align: 'right',
        minWidth: '100',
        sortable: 'custom',
        headerRender(h, scope) {
          return h(
            <span class="render-header-right">
              <span>{$t('$asinSalesUnit')}</span>
              <span>{$t('$chanceLossp2')}</span>
            </span>
          )
        }
      },
      {
        prop: 'sales_rise',
        sortable: 'custom',
        align: 'right',
        minWidth: '150',
        headerRender(h, scope) {
          return h(
            <span class="render-header-right">
              <span>
                {state.compare_type === 'yoy'
                  ? $t('$dashboard_yoy')
                  : $t('$dashboard_mom')}
              </span>
              <span>{$t('$dashboard_sales')}</span>
            </span>
          )
        }
      },
      {
        label: $t('$dashboard_mom_sale_num'),
        prop: 'num',
        align: 'right',
        width: '110',
        sortable: 'custom'
      },
      {
        prop: 'sales_rise_rate',
        sortable: 'custom',
        align: 'right',
        minWidth: '110',
        headerRender(h, scope) {
          return h(
            <div class="render-header-right">
              <span>
                {state.compare_type === 'yoy'
                  ? $t('$dashboard_yoy')
                  : $t('$dashboard_mom')}
              </span>
              <span>{$t('$growth')}</span>
            </div>
          )
        }
      },
      {
        label: $t('$dashboard_category_rise'),
        prop: 'sales_share',
        align: 'right',
        sortable: 'custom',
        minWidth: '110',
        headerRender(h, scope) {
          return h(
            <div class="render-header-right">
              <span>{$t('$dashboard_category_rise')}</span>
              <span>{$t('$trend_table3')}</span>
            </div>
          )
        }
      },
      {
        prop: 'sales_share_growth',
        sortable: 'custom',
        align: 'right',
        minWidth: '110',
        headerRender(h, scope) {
          return h(
            <div class="render-header-right">
              <span>
                {state.compare_type === 'yoy'
                  ? $t('$dashboard_yoy')
                  : $t('$dashboard_mom')}
              </span>
              <span>{$t('$dashboard_rise_grown')}</span>
            </div>
          )
        }
      },
      {
        label: $t('$dashboard_look'),
        prop: 'shop_title',
        minWidth: '50',
        render(h, scope) {
          if (prop.emptyReport) {
            return <i class="fas fa-share-square"></i>
          } else if (!prop.data.report_type) {
            return <i class="fas fa-share-square"></i>
          } else {
            return (
              <i
                class="fas fa-share-square pointer link-color"
                onClick={() => openDialog(scope)}
              ></i>
            )
          }
        }
      }
    ]
    function openDialog(row) {
      state.dialogData.shop_title = row.shop_title
      state.dialogTitle = row.shop_title + '  ' + $t('$dashboard_growInfo')
      state.breadCrumb = [
        { title: $t('$Dashboard') },
        { title: $t('$dashboard_report_2') },
        { title: cloneDeep(prop?.data?.info.date_range).substring(0, 7) },
        { title: $t('$dashboard_growInfo') }
      ]
      state.showDialog = true
      state.dialogLoading = true
      getDialogData(row.platform_shop_code)
    }
    function getDialogData(code) {
      state.dialogTableData = cloneDeep(state.dialogDataArr)
      getShopRiseDetail({
        platform_shop_code: code,
        date:
          state.target_date === '0000-00'
            ? cloneDeep(prop?.data?.info.date_range).substring(0, 7)
            : state.target_date,
        date_type: state.compare_type === 'yoy' ? 'year' : 'month'
      })
        .then((res) => {
          if (res?.data?.code === 20000) {
            state.dialogData = {
              shop_title: state.dialogData.shop_title,
              cid_path: state.dialogData.cid_path,
              ...res?.data?.data
            }
            const resp = {
              compare_ads: state.dialogData?.compare_ads,
              compare_point: state.dialogData.compare_point,
              compare_price: state.dialogData.compare_price,
              is_notice: state.dialogData.is_notice,
              more_price: state.dialogData.more_price,
              more_ads: state.dialogData.more_ads,
              more_day: state.dialogData.more_day,
              more_item: state.dialogData.more_item,
              more_point: state.dialogData.more_point,
              platform_shop_code: state.dialogData.platform_shop_code,
              target_ads: state.dialogData.target_ads,
              target_point: state.dialogData.target_point,
              target_price: state.dialogData.target_price
            }
            state.isNoticed = resp.is_notice
            let str = ''
            if (state.compare_type === 'yoy') {
              str = $t('$trend_line10')
            } else {
              str = $t('$previousMonth')
            }
            let dayTempStr = ''
            if (resp.more_day > 0) {
              dayTempStr = $t('$dashboard_grow_title1', {
                value1: str,
                value2: resp.more_day
              })
            } else if (resp.more_day === 0) {
              dayTempStr = $t('$dashboard_grow_title12', {
                value1: str
              })
            } else {
              dayTempStr = $t('$dashboard_grow_title11', {
                value1: str,
                value2: resp.more_day
              })
            }
            state.dialogTableData[0].data = dayTempStr

            let itemTempStr = ''
            if (resp.more_item > 0 || resp.more_item === '-') {
              itemTempStr =
                resp.more_item + $t('$itemsUp') + str + $t('$salesIncreased')
            } else {
              itemTempStr = str + $t('$noSalesIncrease')
            }
            state.dialogTableData[1].data = itemTempStr

            let adsTemp = ''
            if (resp.more_ads > 0) {
              if (resp.more_ads > 100) {
                adsTemp =
                  $t('adCountIncreased') +
                  str +
                  $t('$comparedWith') +
                  (resp.more_ads - 100) +
                  $t('$moreThanPercentage')
              } else if (resp.more_ads === 100) {
                adsTemp = $t('$adCountIncreased') + str + $t('$sameAdCount')
              } else {
                adsTemp =
                  $t('$adCountIncreased') +
                  str +
                  $t('$comparedWith') +
                  (100 - resp.more_ads) +
                  $t('$lessThanPercentage')
              }
            } else {
              adsTemp =
                $t('adCountIncreased') +
                resp.target_ads +
                $t('$adCountUnits') +
                '（' +
                str +
                $t('$adCountIncreased') +
                resp.compare_ads +
                $t('$endParenthesis')
            }
            state.dialogTableData[2].data = adsTemp

            let priceTemp = ''
            if (resp.more_price > 0) {
              if (resp.more_price > 100) {
                priceTemp =
                  $t('$priceChangeCount') +
                  str +
                  $t('$comparedWith') +
                  (resp.more_price - 100) +
                  $t('$moreThanPercentage')
              } else if (resp.more_price === 100) {
                priceTemp = $t('$priceChangeCount') + str + $t('$$sameAdCount')
              } else {
                priceTemp =
                  $t('$priceChangeCount') +
                  str +
                  $t('$comparedWith') +
                  (100 - resp.more_price) +
                  $t('$lessThanPercentage')
              }
            } else {
              priceTemp =
                $t('$priceChangeCount') +
                resp.target_price +
                $t('$priceUnits') +
                '（' +
                str +
                $t('$priceChangeCount') +
                resp.compare_price +
                $t('$priceUnits') +
                '）'
            }
            state.dialogTableData[3].data = priceTemp
            let pointTemp = ''
            if (resp.more_point > 0) {
              if (resp.more_point > 100) {
                pointTemp =
                  $t('$pointChangeCount') +
                  str +
                  'と比べて' +
                  (resp.more_point - 100) +
                  $t('$moreThanPercentage')
              } else if (resp.more_point === 100) {
                pointTemp =
                  $t('$pointChangeCount') + str + $t('$samePointChange')
              } else {
                pointTemp =
                  $t('$pointChangeCount') +
                  str +
                  'と比べて' +
                  (100 - resp.more_point) +
                  $t('$lessThanPercentage')
              }
            } else {
              pointTemp =
                $t('$pointChangeCount') +
                resp.target_point +
                $t('$pointUnits') +
                '（' +
                str +
                $t('$pointChangeCount') +
                resp.compare_point +
                $t('$pointUnits') +
                '）'
            }
            state.dialogTableData[4].data = pointTemp
          }
        })
        .finally(() => {
          if (state.market === 'yahoo') {
            state.dialogTableData.splice(0, 1)
          }
          state.dialogLoading = false
        })
    }
    function goToItemSearch() {
      window.open(
        `${process.env.BASEURL}/v/item/search?Cpage=${
          state.market
        }&shop_title=${
          state.dialogData.shop_title
        }&cid_path=${encodeURIComponent(
          state.dialogData.cid_path
        )}&calculation=${getDashboardDefaultValue(state.market)}`
      )
    }
    return {
      ...toRefs(state),
      defaultSort,
      changeSort,
      goToItemSearch,
      getCalculationName,
      getDashboardDefaultValue
    }
  }
}
</script>
<style lang="scss" scoped>
:deep(.el-table .cell) {
  line-height: 18px;
}
</style>
