<template>
  <BannerLayout v-if="isDashboard">
    <div class="shop-breadCrumb1">
      <template v-for="(item, index) in breadCrumb" :key="index">
        <span class="split" v-if="index !== 0">></span>
        <span
          :class="item.path ? 'shop-hover-underline' : ''"
          @click="item.path ? goToPath(item.path, 'back') : ''"
        >
          {{ item.title }}
        </span>
      </template>
      <div style="margin-left: 5px; margin-top: 5px">
        {{ $t('$selectAlgorithm') }}:
        {{ getCalculationName(market, getDashboardDefaultValue(market)) }}
      </div>
    </div>
  </BannerLayout>

  <ConditionFrame icon="fas fa-sliders-h">
    <el-form class="shop-form" label-position="left" label-width="70px">
      <el-form-item prop="Col.prop" :label="$t('$category')">
        <CategoryCascadeSales
          :date_end="report_id ? monthList[monthList.length - 1].value : ''"
          :date_start="report_id ? monthList[0].value : ''"
          :market="market"
          v-if="showCategory"
          :cidPath="cidPath"
          :platform_shop_codes="
            shopList.map((item) => {
              return item.platform_shop_code
            })
          "
          @callback="getCategory"
          ref="categoryRef"
        ></CategoryCascadeSales>
      </el-form-item>
      <el-form-item prop="Col.prop" :label="$t('$condition11')">
        <el-checkbox
          v-model="checkAll"
          @change="handleCheckAllChange"
          class="b-margin-right20"
        >
          ALL
        </el-checkbox>
        <el-checkbox-group v-model="shops" @change="changeShops">
          <el-checkbox
            v-for="item in shopList"
            :key="item.platform_shop_code"
            :label="item.platform_shop_code"
          >
            {{ item.shop_title }}
          </el-checkbox>
        </el-checkbox-group>
      </el-form-item>
      <el-form-item prop="Col.prop" :label="$t('$condition9')">
        <NSelect
          v-model="date"
          :dataList="monthList"
          class="select-Width1"
        ></NSelect>
      </el-form-item>
      <span @click="submitForm" class="shop-search">
        {{ $t('$search') }}
      </span>
    </el-form>
  </ConditionFrame>
  <div class="margin-collapse"></div>
  <ResultFrame>
    <ChartFrame
      :chartId="chartId"
      @resize="resize"
      class="n-margin-bottom20"
      @download="getData('download', $event)"
    >
      <template #title>
        <font-awesome-icon :icon="['fas', 'th-list']" class="b-mr-10" />
        {{ $t('$trend_table6') }}
      </template>
      <template #content>
        <div class="table-content" v-loading2="loading" ref="tableRef">
          <NTable
            class="table-main"
            border
            :tableName="tableName"
            :defaultSort="defaultSort"
            :tableData="tableData"
            @changeSort="getData('order', $event)"
            :headerMethod="headerMethod"
          ></NTable>
        </div>
        <div class=".shop-pagination-content">
          <el-pagination
            background
            layout="prev, pager, next"
            :total="totalNum"
            v-model:current-page="curPage"
            :pageSize="pageSize"
            class="b-justify-end q-mt-md"
          />
        </div>
        <div class="margin-collapse"></div>
      </template>
    </ChartFrame>
  </ResultFrame>
  <ItemCompareDialog
    v-model="showDialog"
    @callback="showDialog = false"
  ></ItemCompareDialog>
</template>
<script>
import { computed, reactive, toRefs, ref, nextTick } from 'vue'
import { useRoute } from 'vue-router'

import { debounce } from 'quasar'

import ItemCompareDialog from '../compare/ItemCompareDialog.vue'
import { getLocal } from '../list/compare/compare'

import { getReportConfig } from '@/api/dashboard.js'
import { getCompareShopItems } from '@/api/shop/shop.js'
import { $t } from '@/boot/i18n'
import ChartFrame from '@/components/ChartFrame'
import ConditionFrame from '@/components/ConditionFrame'
import NTable from '@/components/NTable'
import ResultFrame from '@/components/ResultFrame'
import Tooltip from '@/components/Tooltip.vue'
import CategoryCascadeSales from '@/components/categorySales.vue'
import NSelect from '@/components/form/NSelect.vue'
import BannerLayout from '@/layouts/BannerLayout.vue'
import router from '@/router/index.js'
import { getDateArray } from '@/util'
import {
  getCalculationName,
  getDashboardDefaultValue
} from '@/util/calculation.js'
import { getMonthsInRange } from '@/util/date'
import { NDownLoad } from '@/util/download'
import { getSmallImg } from '@/util/getSmallImg.js'
import { useMixPagination } from '@/util/mixPagination.js'
import { numFormat } from '@/util/numFormat'

export default {
  // 接受路由参数 cid_path， shop， date
  name: 'shopItems',
  components: {
    ConditionFrame,
    ResultFrame,
    ChartFrame,
    NTable,
    ItemCompareDialog,
    CategoryCascadeSales,
    NSelect,
    BannerLayout
  },
  setup(props, { emit }) {
    const route = useRoute()
    const state = reactive({
      breadCrumb: [
        { title: $t('$Dashboard') },
        { title: $t('$dashboard_report_3') },
        { title: $t('$dashboard_grow_title8'), path: 'shopCategoryCompare' },
        { title: $t('$dashboard_grow_title9') }
      ],
      isDashboard: false,
      market: route.query?.Cpage || 'rakuten',
      showDialog: false,
      checkAll: true,
      monthList: [],
      shopList: [],
      cidPath: route.query?.cid_path
        ? decodeURIComponent(route.query.cid_path)
        : '',
      shops: route.query.shops
        ? JSON.parse(decodeURIComponent(route.query.shops))
        : [],
      date: route.query.date || '',
      date_range: '',
      showCategory: false,
      report_id: '',
      tableRef: null
    })
    const params = reactive({
      cid_path: state.cidPath,
      platform_shop_codes: state.shops,
      market: state.market,
      date: state.date,
      sort_type: route.query?.item_title || 'sales_total',
      order_type: route.query?.order_type || 'desc'
    })
    const defaultSort = ref({
      prop: params.sort_type,
      order: params.order_type === 'desc' ? 'descending' : 'ascending'
    })
    const {
      loading,
      curPage,
      pageSize,
      result: tableData,
      totalNum,
      resData,
      queryData
    } = useMixPagination({
      step: 10,
      apiFunc: getCompareShopItems,
      params,
      resultFunc: formatter,
      cancelMountedQuery: true
    })
    async function init() {
      state.report_id = route.query.report_id
      if (route.path.indexOf('/dashboard') > -1) {
        state.isDashboard = true
      } else {
        state.isDashboard = false
      }
      if (route.query.report_id) {
        // dashboard 初始化
        const param = {
          report_id: route.query.report_id,
          report_type: 3
        }
        const res = await getReportConfig(param)
        state.market = res.data.data.market
        params.market = state.market
        state.date_range = res.data.data.date_range
        state.monthList = []
        let arr = []
        if (state.date_range === 'last3m') {
          arr = getDateArray(3, 'month', 32)
        } else if (state.date_range === 'last6m') {
          arr = getDateArray(6, 'month', 32)
        } else if (state.date_range === 'last12m') {
          arr = getDateArray(12, 'month', 32)
        } else {
          arr = getDateArray(14, 'month', 32)
        }
        arr.reverse().forEach((item) => {
          state.monthList.push({ value: item, label: item })
        })
        state.shopList = res.data.data.shops
        state.shops = JSON.parse(decodeURIComponent(route.query.shops))
      } else {
        // shop初始化
        const monthRange = getLocal(state.market + 'shop-dateRange').monthRange
        const arr = getMonthsInRange(monthRange.start, monthRange.end)
        arr.forEach((item) => {
          state.monthList.push({ value: item, label: item })
        })
        state.shopList = getLocal(state.market + 'NewShopIds') || []
        if (state.shops.length < 1) {
          state.shopList.forEach((item) => {
            state.shops.push(item.platform_shop_code)
          })
        }
      }
      if (
        // 日期校验
        !state.date ||
        new Date(route.query?.date).getTime() >
          new Date(
            state.monthList[state.monthList.length - 1].value
          ).getTime() ||
        new Date(route.query?.date).getTime() <
          new Date(state.monthList[0].value).getTime()
      ) {
        state.date = state.monthList[state.monthList.length - 1].value
        params.date = state.date
      }
      state.checkAll = state.shops.length === state.shopList.length
      state.showCategory = true
      if (!route.query.cid_path) {
        queryData(1, true)
      }
    }
    init()

    function changeShops() {
      if (state.shops.length === state.shopList.length) {
        state.checkAll = true
      } else {
        state.checkAll = false
      }
    }
    state.tableName = [
      // img 商品名 asin category 价格 广告出稿 包邮 在库 point (7 14 30) 评价 评分 出品者数 fba出品者数 追击 操作
      {
        label: $t('$itemName'),
        width: 80,
        render(h, scope) {
          return <img src={scope.item_image} width="60" height="60" />
        }
      },
      {
        label: $t('$itemName'),
        minWidth: 260,
        render(h, scope) {
          return (
            <div class="table-title">
              <a
                target="_blank"
                href={scope.item_url}
                v-html={scope.item_title}
              ></a>
            </div>
          )
        }
      },
      {
        label: $t('$category'),
        minWidth: 120,
        render(h, scope) {
          return h(
            <div class="table-category">
              {scope?.category
                ? Object.keys(scope?.category)?.map((item, index) => (
                    <span>
                      {index > 0 ? <span class="red">»</span> : ''}
                      <span
                        class="table-title"
                        onClick={() => {
                          goToPath(item)
                        }}
                      >
                        {scope?.category[item]}
                      </span>
                    </span>
                  ))
                : ''}
            </div>
          )
        }
      },
      {
        label: $t('$shopName'),
        width: 130,
        prop: 'shop_title',
        render(h, scope) {
          return (
            <div class="table-title">
              <a
                target="_blank"
                href={scope.shop_url}
                v-html={scope.shop_title}
              ></a>
            </div>
          )
        }
      },
      {
        label: $t('$price2'),
        prop: 'price',
        align: 'right',
        width: 80,
        sortable: 'custom',
        fitColumn: true
      },
      {
        label: $t('$point'),
        prop: 'point',
        width: 50,
        sortable: 'custom',
        headerRender(h, scope) {
          if (state.market === 'amazon') {
            return (
              <span class="table-header">
                <span>{$t('$point')}</span>
                <Tooltip msg={$t('$shop_point_tooltip')}></Tooltip>
              </span>
            )
          } else {
            return (
              <span class="table-header">
                <span>{$t('$point')}</span>
              </span>
            )
          }
        },
        render(h, scope) {
          return h(
            <div>
              {' '}
              <span>
                {scope.point !== '' ? scope.point + $t('$pointUnit') : ''}
              </span>
            </div>
          )
        }
      },
      {
        prop: 'lv0rank',
        width: 100,
        align: 'right',
        sortable: 'custom',
        fitColumn: true,
        headerRender(h, scope) {
          return (
            <div class="render-header-row ">
              <div class="render-header">
                <span>{$t('$shop_1v0_rank_best1')}</span>
                <span class="render-header-row">
                  {$t('$trend_index4')}
                  <Tooltip msg={$t('$shop_1v0_rank_tooltip')}></Tooltip>
                </span>
              </div>
            </div>
          )
        }
      },
      {
        prop: 'lv1rank',
        width: 40,
        sortable: 'custom',
        fitColumn: true,
        headerRender(h, scope) {
          return (
            <span>
              <span>{$t('$shop_1v1_rank_best')}</span>
              <Tooltip msg={$t('$shop_1v1_rank_tooltip')}></Tooltip>
            </span>
          )
        },
        render(h, scope) {
          return <div style="text-align: right">{scope.lv1rank}</div>
        }
      },
      {
        prop: 'lv2rank',
        width: 40,
        sortable: 'custom',
        fitColumn: true,
        headerRender(h, scope) {
          return (
            <span>
              <span>{$t('$shop_1v2_rank_best')}</span>
              <Tooltip msg={$t('$shop_1v2_rank_tooltip')}></Tooltip>
            </span>
          )
        },
        render(h, scope) {
          return (
            <div style="width:100%;padding:0;margin:0;text-align: right">
              {scope.lv2rank}
            </div>
          )
        }
      },
      {
        prop: 'lv3rank',
        width: 40,
        sortable: 'custom',
        fitColumn: true,
        headerRender(h, scope) {
          return (
            <span>
              <span>{$t('$shop_1v3_rank_best')}</span>
              <Tooltip msg={$t('$shop_1v3_rank_tooltip')}></Tooltip>
            </span>
          )
        },
        render(h, scope) {
          return <div style="text-align: right">{scope.lv3rank}</div>
        }
      },
      {
        prop: 'sales_total',
        width: 120,
        align: 'right',
        sortable: 'custom',
        fitColumn: true,
        headerRender(h, scope) {
          return h(
            <div class="render-header-row ">
              <div class="render-header">
                <span>{$t('$asinSalesUnit')}</span>
                <span class="render-header-row">
                  {$t('$chanceLossp2')}
                  <Tooltip
                    msg={
                      state.market === 'rakuten'
                        ? $t('$scale_table4')
                        : $t('$shop_month_tooltip_yahoo')
                    }
                  ></Tooltip>
                </span>
              </div>
            </div>
          )
        }
      },
      {
        prop: 'num_total',
        width: 100,
        align: 'right',
        sortable: 'custom',
        fitColumn: true,
        headerRender(h, scope) {
          return (
            <span class="render-header ">
              <span>{$t('$hotShop_table29')}</span>
              <span class="render-header-row">
                {$t('$stat_k_mum_unit')}
                <Tooltip
                  msg={
                    state.market === 'rakuten'
                      ? $t('$shop_tableName33')
                      : $t('$shop_tableName34')
                  }
                ></Tooltip>
              </span>
            </span>
          )
        }
      }
    ]
    const submitForm = debounce(function () {
      getData('search')
    }, 500)
    function getData(type, info) {
      if (type === 'order') {
        params.sort_type = info.prop
        params.order_type = info.order === 'descending' ? 'desc' : 'asc'
        defaultSort.value.prop = info.prop
        defaultSort.value.order = info.order
        queryData(1, true)
      } else if (type === 'download') {
        NDownLoad(
          { ...params, dl_type: info },
          '/shop/get-compare-shop-items',
          info
        )
      } else if (type === 'search') {
        if (!route.query.report_id) {
          changeBreadcrumb()
        }
        if (state.shops.length === 0) {
          state.shopList.forEach((item) => {
            state.shops.push(item.platform_shop_code)
          })
          state.checkAll = true
        }
        params.cid_path = state.cidPath
        params.platform_shop_codes = state.shops
        params.date = state.date
        queryData(1, true)
      }
    }
    function formatter(data) {
      data.forEach((item, index) => {
        item.item_image = getSmallImg(state.market, item.item_image)
        item.lv0rank = item.lv0rank * 1 > 0 ? numFormat(item.lv0rank) : '--'
        item.lv1rank = item.lv1rank * 1 > 0 ? numFormat(item.lv1rank) : '--'
        item.lv2rank = item.lv2rank * 1 > 0 ? numFormat(item.lv2rank) : '--'
        item.lv3rank = item.lv3rank * 1 > 0 ? numFormat(item.lv3rank) : '--'
        item.sales_total = numFormat(item.sales_total / 1000)
        item.num_total = numFormat(item.num_total)
        item.price = numFormat(item.price)
      })
      return data
    }
    function goToPath(code, type) {
      if (route.path.indexOf('/dashboard') > -1) {
        if (type === 'back') {
          router.push({
            name: code,
            query: {
              Cpage: route.query.Cpage || 'rakuten',
              date: route.query.date,
              report_id: route.query.report_id
            }
          })
        } else {
          loading.value = true
          state.cidPath = code
          state.date = params.date
          state.shops = params.platform_shop_codes
          changeShops()
          nextTick(() => {
            categoryRef.value.init()
          })
        }
      } else {
        loading.value = true
        state.cidPath = code
        state.date = params.date
        state.shops = params.platform_shop_codes
        changeShops()
        nextTick(() => {
          categoryRef.value.init()
        })
      }
    }
    function getCategory(category, title, flag) {
      state.cidPath = category
      if (flag) {
        getData('search', '')
      }
    }
    const tableTitle = computed(() => {
      const length = tableData.value.length || 0
      if (length > 0) {
        return $t('$shop_table_title', {
          value: totalNum.value,
          value1: (curPage.value - 1) * pageSize.value + 1,
          value2:
            curPage.value * pageSize.value > totalNum.value
              ? totalNum.value
              : curPage.value * pageSize.value
        })
      } else {
        return ''
      }
    })
    function headerMethod({ row, column, rowIndex, columnIndex }) {
      if (row[0].level === 1) {
        row[0].colSpan = 0
        row[1].colSpan = 2
        if (columnIndex === 0) {
          return { display: 'none' }
        }
      }
    }
    function handleCheckAllChange(val) {
      state.shops = []
      if (val) {
        state.shopList.forEach((item) => {
          state.shops.push(item.platform_shop_code)
        })
      }
    }

    const categoryRef = ref(null)
    function changeBreadcrumb() {
      emit('changeBreadcrumb', categoryRef.value.selectCategory)
    }

    async function resetBreadcrumb(item) {
      await categoryRef.value.changeCategoryByLevel(item.cid, item.level)
      getData('search', '')
    }

    function getCid() {
      return state.cidPath
    }

    return {
      ...toRefs(state),
      loading,
      curPage,
      submitForm,
      pageSize,
      tableData,
      tableTitle,
      totalNum,
      resData,
      defaultSort,
      getData,
      getCategory,
      handleCheckAllChange,
      headerMethod,
      goToPath,
      changeShops,
      resetBreadcrumb,
      categoryRef,
      getCid,
      init,
      getCalculationName,
      getDashboardDefaultValue
    }
  }
}
</script>
