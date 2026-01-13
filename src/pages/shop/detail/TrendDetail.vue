<template>
  <div class="shop-breadCrumb">
    <template v-for="(item, index) in breadCrumb" :key="index">
      <span class="split" v-if="index !== 0">></span>
      <span
        :class="item.path ? 'shop-hover-underline' : ''"
        @click="item.path ? goToPath(item.path) : ''"
      >
        {{ item.title }}
      </span>
    </template>
  </div>
  <Calculation
    :market="market"
    :syncLocal="true"
    classType="save-to-local-type"
    @change="submitForm"
    v-if="dateType === 'month'"
  ></Calculation>
  <ConditionFrame icon="fas fa-sliders-h">
    <div>
      <el-form
        class="shop-form"
        label-position="left"
        label-width="180px"
        v-loading2="conditionLoading"
      >
        <el-form-item prop="Col.prop" :label="$t('$category')">
          <CategoryCascade
            :cidPath="cidPath"
            @callback="getCategory"
            v-if="showCategory"
            @getCategoryTitles="getCategoryTitles"
          ></CategoryCascade>
        </el-form-item>
        <el-row>
          <el-col :span="8">
            <el-form-item prop="Col.prop" :label="$t('$itemIncludeKeyword')">
              <el-input v-model="itemKeywordLike" class="shop-input"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item prop="Col.prop" :label="$t('$itemExcludeKeyword')">
              <el-input v-model="itemKeywordCut" class="shop-input"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item
          prop="Col.prop"
          :label="
            market === 'amazon'
              ? $t('$shop_item_codes_amazon')
              : $t('$shop_item_codes')
          "
        >
          <el-input v-model="itemCode" class="shop-input"></el-input>
        </el-form-item>
        <el-form-item :label="$t('$logDate')" v-if="dateType === 'day'">
          <NDatePicker v-model="date" :clearable="false"></NDatePicker>
        </el-form-item>
        <el-form-item :label="$t('$condition9')" v-else>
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
    </div>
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
        {{ tableTitle }}
      </template>
      <template #content>
        <div class="table-content" v-loading2="loading">
          <NTable
            border
            :tableName="tableName"
            :tableData="tableData"
            :headerMethod="headerMethod"
            @changeSort="getData('order', $event)"
            :defaultSort="defaultSort"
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
    <ItemCompare
      :isShop="true"
      ref="compareRef"
      @compare="goToCompare"
    ></ItemCompare>
  </ResultFrame>
</template>
<script>
import { computed, reactive, toRefs, ref, nextTick } from 'vue'
import { useRouter, useRoute } from 'vue-router'

import dayjs from 'dayjs'
import { debounce } from 'lodash'

import { getLocal } from '../list/compare/compare'
import ItemCompare from '../list/compare/itemCompare.vue'

import { getShopDetail } from '@/api/shop'
import { getTrendDetail } from '@/api/shop/shop.js'
import { $t } from '@/boot/i18n'
import Calculation from '@/components/Calculation'
import CategoryCascade from '@/components/CategoryCascade.vue'
import ChartFrame from '@/components/ChartFrame'
import ConditionFrame from '@/components/ConditionFrame'
import NTable from '@/components/NTable'
import ResultFrame from '@/components/ResultFrame'
import Tooltip from '@/components/Tooltip.vue'
import NDatePicker from '@/components/form/NDatePicker.vue'
import NSelect from '@/components/form/NSelect.vue'
import router from '@/router/index.js'
import store from '@/store/index.js'
import { getMonthsInRange } from '@/util/date'
import { filterParams } from '@/util/diff'
import { NDownLoad } from '@/util/download'
import { getSmallImg } from '@/util/getSmallImg.js'
import { useMixPagination } from '@/util/mixPagination.js'
import { numFormat } from '@/util/numFormat'

export default {
  components: {
    ConditionFrame,
    ResultFrame,
    ChartFrame,
    NTable,
    NDatePicker,
    CategoryCascade,
    NSelect,
    ItemCompare,
    Calculation
  },
  setup() {
    const route = useRouter()
    const state = reactive({
      market: route.currentRoute.value.query?.Cpage || 'rakuten',
      platform_shop_code: route.currentRoute.value.query.platform_shop_code
        ? decodeURIComponent(route.currentRoute.value.query.platform_shop_code)
        : '',
      cidPath: route.currentRoute.value.query.cid_path
        ? decodeURIComponent(route.currentRoute.value.query.cid_path)
        : '',
      date: route.currentRoute.value.query?.date || '',
      dateType: route.currentRoute.value.query?.type || 'day',
      itemKeywordLike: route.currentRoute.value.query?.item_keyword_like
        ? decodeURIComponent(route.currentRoute.value.query?.item_keyword_like)
        : '',
      itemKeywordCut: route.currentRoute.value.query?.item_keyword_cut
        ? decodeURIComponent(route.currentRoute.value.query?.item_keyword_cut)
        : '',
      itemCode: route.currentRoute.value.query?.item_code
        ? decodeURIComponent(route.currentRoute.value.query?.item_code)
        : '',
      tableName: [],
      showCategory: true,
      monthList: [],
      conditionLoading: false,
      tableData: [],
      breadCrumb: [],
      compareRef: null,
      categoryTitles: '',
    })
    function getShopInfo() {
      const params = {
        market: state.market,
        platform_shop_code: state.platform_shop_code
      }
      getShopDetail(params).then((res) => {
        if (res.data.code === 20000) {
          state.breadCrumb.splice(3, 0, {
            title: res.data.data.shop_title,
            path: 'shopList'
          })
        }
      })
    }
    getShopInfo()
    if (state.dateType === 'month') {
      const monthRange = getLocal(state.market + 'shop-dateRange').monthRange
      const arr = getMonthsInRange(monthRange.start, monthRange.end)
      arr.forEach((item) => {
        state.monthList.push({ value: item, label: item })
      })
      if (
        !state.date ||
        new Date(state.date).getTime() < new Date(monthRange.start).getTime() ||
        new Date(state.date).getTime() > new Date(monthRange.end).getTime()
      ) {
        state.date = monthRange.end
      }
    } else {
      if (
        !state.date ||
        new Date(state.date).getTime() <
          new Date(
            getLocal(state.market + 'shop-dateRange').dayRange.start
          ).getTime() ||
        new Date(state.date).getTime() >
          new Date(
            getLocal(state.market + 'shop-dateRange').dayRange.end
          ).getTime()
      ) {
        state.date = dayjs(
          new Date(new Date().getFullYear(), new Date().getMonth() - 1, 1)
        ).format('YYYY-MM-DD')
      }
    }

    const params = reactive({
      market: state.market,
      cid_path: state.cidPath,
      date: state.date,
      date_type: state.dateType,
      platform_shop_codes: state.platform_shop_code
        ? [state.platform_shop_code]
        : [],
      item_keyword_like: state.itemKeywordLike,
      item_keyword_cut: state.itemKeywordCut,
      item_code: state.itemCode,
      sort_type:
        route.currentRoute.value.query?.type === 'month'
          ? 'sales_total'
          : state.market === 'amazon'
          ? 'price'
          : 'lv0rank',
      order_type: 'desc'
    })
    state.breadCrumb.push(
      {
        title: state.market.replace(
          state.market[0],
          state.market[0].toUpperCase()
        )
      },
      { title: $t('$shopAnalysis') },
      { title: $t('$shop_all'), path: 'shopList' },
      { title: $t('$ShopSituation'), path: 'trend' }
    )
    if (params.date_type === 'day') {
      state.breadCrumb.push({ title: $t('$shop_tableName19') })
    } else {
      state.breadCrumb.push({ title: $t('$shop_tableName20') })
    }
    const defaultSort = ref({
      prop:
        route.currentRoute.value.query?.type === 'month'
          ? 'sales_total'
          : state.market === 'amazon'
          ? 'price'
          : 'lv0rank',
      order: 'descending'
    })
    getTableName()
    function getCategory(category, flag) {
      if (!flag) {
        state.conditionLoading = true
      } else {
        state.cidPath = category
        state.conditionLoading = false
      }
    }
    function getTableName() {
      if (params.date_type === 'day') {
        if (state.market === 'amazon') {
          // asin img 商品名  category
          state.tableName = [
            {
              label: $t('$asin'),
              width: 70,
              prop: 'asin',
              fitColumn: true
            },
            {
              label: $t('$itemName'),
              width: 70,
              render(h, scope) {
                return (
                  <img
                    src={scope.item_image}
                    width="60"
                    height="60"
                    class="b-pointer"
                    onClick={() => addItem(scope)}
                  />
                )
              }
            },
            {
              label: $t('$itemName'),
              width: 'auto',
              minWidth: 300,
              render(h, scope) {
                return (
                  <div class="table-title">
                    <a target="_blank" href={scope.item_url}>
                      {' '}
                      {scope.item_title}
                    </a>
                  </div>
                )
              }
            },
            {
              label: $t('$category'),
              width: 280,
              render(h, scope) {
                return h(
                  <div class="table-category">
                    {scope?.category
                      ? Object.keys(scope?.category)?.map((item, index) => (
                          <span>
                            {' '}
                            {index > 0 ? <span class="red">»</span> : ''}{' '}
                            <span
                              class="table-title"
                              onClick={() => {
                                goToPath('goBack', item)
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
              label: $t('$hotShop_index7'),
              width: 120,
              prop: 'price',
              fitColumn: true,
              sortable: true
            }
          ]
        } else {
          // img 商品名  category price point 1v0 1v1 1v2 1v3
          state.tableName = [
            {
              label: $t('$itemName'),
              width: 70,
              render(h, scope) {
                return (
                  <img
                    src={scope.item_image}
                    width="60"
                    height="60"
                    class="b-pointer"
                    onClick={() => addItem(scope)}
                  />
                )
              }
            },
            {
              label: $t('$itemName'),
              width: 'auto',
              minWidth: 300,
              render(h, scope) {
                return (
                  <div class="table-title">
                    <a target="_blank" href={scope.item_url}>
                      {' '}
                      {scope.item_title}
                    </a>
                  </div>
                )
              }
            },
            {
              label: $t('$category'),
              minWidth: 150,
              render(h, scope) {
                return h(
                  <div class="table-category">
                    {scope?.category
                      ? Object.keys(scope?.category)?.map((item, index) => (
                          <span>
                            {' '}
                            {index > 0 ? <span class="red">»</span> : ''}{' '}
                            <span
                              class="table-title"
                              onClick={() => {
                                goToPath('goBack', item)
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
              label: $t('$price2'),
              width: 80,
              prop: 'price',
              sortable: 'custom',
              fitColumn: true
            },
            {
              label: $t('$point'),
              width: 50,
              prop: 'point',
              sortable: 'custom',
              fitColumn: true,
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
              width: 80,
              sortable: 'custom',
              fitColumn: true,
              headerRender(h, scope) {
                return (
                  <span>
                    <span>{$t('$shop_1v0_rank')}</span>
                    <Tooltip msg={$t('$shop_1v0_rank_tooltip')}></Tooltip>
                  </span>
                )
              }
            },
            {
              prop: 'lv1rank',
              width: 90,
              sortable: 'custom',
              fitColumn: true,
              headerRender(h, scope) {
                return (
                  <span>
                    <span>{$t('$shop_1v1_rank')}</span>
                    <Tooltip msg={$t('$shop_1v1_rank_tooltip')}></Tooltip>
                  </span>
                )
              }
            },
            {
              prop: 'lv2rank',
              width: 90,
              sortable: 'custom',
              fitColumn: true,
              headerRender(h, scope) {
                return (
                  <span>
                    <span>{$t('$shop_1v2_rank')}</span>
                    <Tooltip msg={$t('$shop_1v2_rank_tooltip')}></Tooltip>
                  </span>
                )
              }
            },
            {
              prop: 'lv3rank',
              width: 90,
              sortable: 'custom',
              fitColumn: true,
              headerRender(h, scope) {
                return (
                  <span>
                    <span>{$t('$shop_1v3_rank')}</span>
                    <Tooltip msg={$t('$shop_1v3_rank_tooltip')}></Tooltip>
                  </span>
                )
              }
            }
          ]
        }
      } else {
        if (state.market === 'amazon') {
          // ASIN,商品名 ， ジャンル， 平均価格（円），売上指数（千円）, 月販売量(個)
          state.tableName = [
            {
              label: $t('$asin'),
              width: 70,
              prop: 'asin',
              fitColumn: true
            },
            {
              label: $t('$itemName'),
              width: 70,
              render(h, scope) {
                return (
                  <img
                    src={scope.item_image}
                    width="60"
                    height="60"
                    class="b-pointer"
                    onClick={() => addItem(scope)}
                  />
                )
              }
            },
            {
              label: $t('$itemName'),
              width: 'auto',
              minWidth: 300,
              render(h, scope) {
                return (
                  <div class="table-title">
                    <a target="_blank" href={scope.item_url}>
                      {' '}
                      {scope.item_title}
                    </a>
                  </div>
                )
              }
            },
            {
              label: $t('$category'),
              width: 180,
              render(h, scope) {
                return h(
                  <div class="table-category">
                    {scope?.category
                      ? Object.keys(scope?.category)?.map((item, index) => (
                          <span>
                            {' '}
                            {index > 0 ? <span class="red">»</span> : ''}{' '}
                            <span
                              class="table-title"
                              onClick={() => {
                                goToPath('goBack', item)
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
              label: $t('$hotShop_index7'),
              width: 120,
              prop: 'price',
              sortable: 'custom',
              fitColumn: true
            },
            {
              label: $t('$hotShop_table14'),
              width: 180,
              prop: 'sales_total',
              sortable: 'custom',
              fitColumn: true,
              headerRender(h, scope) {
                return (
                  <span>
                    <span>{$t('$hotShop_table14')}</span>
                    <Tooltip msg={$t('$shop_detail_40')}></Tooltip>
                  </span>
                )
              }
            },
            {
              label: $t('$hotShop_table25'),
              width: 120,
              prop: 'num_total',
              sortable: 'custom',
              fitColumn: true
            }
          ]
        } else {
          state.tableName = [
            {
              label: $t('$itemName'),
              minWidth: 70,
              render(h, scope) {
                return (
                  <img
                    src={scope.item_image}
                    width="60"
                    height="60"
                    class="b-pointer"
                    onClick={() => addItem(scope)}
                  />
                )
              }
            },
            {
              label: $t('$itemName'),
              width: 'auto',
              minWidth: 300,
              render(h, scope) {
                return (
                  <div class="table-title">
                    <a target="_blank" href={scope.item_url}>
                      {' '}
                      {scope.item_title}
                    </a>
                  </div>
                )
              }
            },
            {
              label: $t('$category'),
              minWidth: 150,
              render(h, scope) {
                return h(
                  <div class="table-category">
                    {scope?.category
                      ? Object.keys(scope?.category)?.map((item, index) => (
                          <span>
                            {' '}
                            {index > 0 ? <span class="red">»</span> : ''}{' '}
                            <span
                              class="table-title"
                              onClick={() => {
                                goToPath('goBack', item)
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
              label: $t('$price2'),
              width: 60,
              prop: 'price',
              sortable: 'custom',
              fitColumn: true
            },
            {
              label: $t('$point'),
              width: 30,
              prop: 'point',
              sortable: 'custom',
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
              width: 50,
              sortable: 'custom',
              fitColumn: true,
              headerRender(h, scope) {
                return (
                  <span>
                    <span>{$t('$shop_1v0_rank_best')}</span>
                    <Tooltip msg={$t('$shop_1v0_rank_tooltip')}></Tooltip>
                  </span>
                )
              }
            },
            {
              prop: 'lv1rank',
              width: 50,
              sortable: 'custom',
              fitColumn: true,
              headerRender(h, scope) {
                return (
                  <span>
                    <span>{$t('$shop_1v1_rank_best')}</span>
                    <Tooltip msg={$t('$shop_1v1_rank_tooltip')}></Tooltip>
                  </span>
                )
              }
            },
            {
              prop: 'lv2rank',
              width: 50,
              sortable: 'custom',
              fitColumn: true,
              headerRender(h, scope) {
                return (
                  <span>
                    <span>{$t('$shop_1v2_rank_best')}</span>
                    <Tooltip msg={$t('$shop_1v2_rank_tooltip')}></Tooltip>
                  </span>
                )
              }
            },
            {
              prop: 'lv3rank',
              width: 50,
              sortable: 'custom',
              fitColumn: true,
              headerRender(h, scope) {
                return (
                  <span>
                    <span>{$t('$shop_1v3_rank_best')}</span>
                    <Tooltip msg={$t('$shop_1v3_rank_tooltip')}></Tooltip>
                  </span>
                )
              }
            },
            {
              label: $t('$hotShop_table14'),
              width: 70,
              prop: 'sales_total',
              sortable: 'custom',
              fitColumn: true,
              headerRender(h, scope) {
                return (
                  <span>
                    <span>{$t('$hotShop_table14')}</span>
                    <Tooltip msg={$t('$stat_sales_tooltip')}></Tooltip>
                  </span>
                )
              }
            },
            {
              label: $t('$hotShop_table25'),
              width: 70,
              prop: 'num_total',
              sortable: 'custom',
              fitColumn: true
            }
          ]
        }
      }
    }
    function getAllAuth(auth) {
      return store.getters['example/getAllAuth'](auth)
    }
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
      apiFunc: getTrendDetail,
      params,
      resultFunc: formatter
    })
    function formatter(data) {
      data.forEach((item, index) => {
        item.item_image = getSmallImg(state.market, item.item_image)
        item.price = numFormat(item.price)
        item.pre_price = numFormat(item.pre_price)
        item.after_price = numFormat(item.after_price)
        item.sales_total = numFormat(item.sales_total / 1000)
        item.num_total = numFormat(item.num_total)
        item.lv0rank = item.lv0rank * 1 > 0 ? item.lv0rank : '--'
        item.lv1rank = item.lv1rank * 1 > 0 ? item.lv1rank : '--'
        item.lv2rank = item.lv2rank * 1 > 0 ? item.lv2rank : '--'
        item.lv3rank = item.lv3rank * 1 > 0 ? item.lv3rank : '--'
      })
      return data
    }
    function getData(type, info) {
      if (type === 'download') {
        NDownLoad({ ...params, dl_type: info }, '/shop/get-trend-detail', info)
      } else if (type === 'order') {
        params.sort_type = info.prop
        params.order_type = info.order === 'descending' ? 'desc' : 'asc'
        defaultSort.value.prop = info.prop
        defaultSort.value.order = info.order
        queryData(1, true)
      } else if (type === 'search') {
        params.cid_path = state.cidPath
        params.date = state.date
        params.date_type = state.dateType
        params.item_code = state.itemCode
        params.item_keyword_like = state.itemKeywordLike
        params.item_keyword_cut = state.itemKeywordCut
        getTableName()
        queryData(1, true)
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
      if (state.market === 'amazon') {
        if (row[0].level === 1) {
          row[1].colSpan = 0
          row[2].colSpan = 2
          if (columnIndex === 1) {
            return { display: 'none' }
          }
        }
      } else {
        if (row[0].level === 1) {
          row[0].colSpan = 0
          row[1].colSpan = 2
          if (columnIndex === 0) {
            return { display: 'none' }
          }
        }
      }
    }
    function goToPath(path, code) {
      if (path === 'goBack') {
        params.cid_path = code
        state.showCategory = false
        state.cidPath = code
        nextTick(() => {
          state.showCategory = true
        })

        queryData(1, true)
      } else {
        router.push({
          name: path,
          query: filterParams({
            Cpage: state.market,
            platform_shop_code: encodeURIComponent(state.platform_shop_code)
          })
        })
      }
    }
    const submitForm = debounce(function () {
      getData('search', '')
    }, 500)

    function addItem(row) {
      state.compareRef.addItem(row)
    }

    const route1 = useRoute()
    function goToCompare() {
      router.push({
        name: 'shopItemCompare',
        query: {
          platform_shop_code: route1.query.platform_shop_code,
          Cpage: route1.query.Cpage
        }
      })
    }
    const getCategoryTitles = (string) => {
      state.categoryTitles = string
    }
    return {
      ...toRefs(state),
      getAllAuth,
      defaultSort,
      loading,
      curPage,
      pageSize,
      tableData,
      tableTitle,
      totalNum,
      resData,
      getData,
      headerMethod,
      goToPath,
      getCategory,
      submitForm,
      addItem,
      goToCompare,
      getCategoryTitles
    }
  }
}
</script>
