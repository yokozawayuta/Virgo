<template>
  <ConditionFrame icon="fas fa-sliders-h">
    <el-form
      class="shop-form"
      label-position="left"
      label-width="70px"
      v-loading2="conditionLoading"
    >
      <el-form-item prop="Col.prop" :label="$t('$category')">
        <CategoryCascade
          :cidPath="cidPath"
          @callback="getCategory"
          v-if="showCategory"
        ></CategoryCascade>
      </el-form-item>
      <el-form-item prop="Col.prop" :label="$t('$itemName')">
        <el-input
          v-model="item_title"
          class="shop-input"
          :placeholder="market === 'amazon' ? $t('$shop_placeholder_asin') : ''"
        ></el-input>
      </el-form-item>
      <el-form-item :label="$t('$trackType')">
        <NSelect
          v-model="adType"
          :dataList="typeList"
          class="select-Width3"
        ></NSelect>
        <NSelect
          v-model="adType1"
          :dataList="adsList1"
          class="select-Width3"
          v-if="adType"
        ></NSelect>
      </el-form-item>
      <el-form-item :label="$t('$condition9')">
        <NSelect
          v-model="date"
          :dataList="monthList"
          class="select-Width1"
        ></NSelect>
      </el-form-item>
      <span @click="submit" class="shop-search">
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
        {{ tableTitle }}
      </template>
      <template #content>
        <div class="table-content" v-loading2="loading">
          <NTable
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
        <ItemCompare
          :isShop="true"
          ref="compareRef"
          @compare="goToCompare"
          @stopMove="stopMove"
          @startMove="startMove"
        ></ItemCompare>
      </template>
    </ChartFrame>
    <ItemNoticePanel
      v-if="tableData.length > 0"
      class="notice-track2"
    ></ItemNoticePanel>
  </ResultFrame>
</template>
<script>
import {
  computed,
  reactive,
  toRefs,
  ref,
  watch,
  nextTick,
  onMounted
} from 'vue'
import { useRoute } from 'vue-router'
import { useStore } from 'vuex'

import { debounce } from 'lodash'

import { getAdTypeList } from '../commonJs/shopAdType'
import AdIconVue from '../component/adIcon/AdIcon.vue'
import { getLocal } from '../list/compare/compare'
import ItemCompare from '../list/compare/itemCompare.vue'

import { getTopItemList } from '@/api/shop/shop.js'
import { $t } from '@/boot/i18n'
import CategoryCascade from '@/components/CategoryCascade.vue'
import ChartFrame from '@/components/ChartFrame'
import ConditionFrame from '@/components/ConditionFrame'
import NTable from '@/components/NTable'
import ResultFrame from '@/components/ResultFrame'
import Tooltip from '@/components/Tooltip.vue'
import NSelect from '@/components/form/NSelect.vue'
import { ItemNoticePanel } from '@/components/pages/item/'
import router from '@/router/index.js'
import { getMonthsInRange } from '@/util/date'
import { filterParams, setShopSession } from '@/util/diff'
import { NDownLoad } from '@/util/download'
import { getSmallImg } from '@/util/getSmallImg.js'
import { useMixPagination } from '@/util/mixPagination.js'
import { numFormat } from '@/util/numFormat'
import dayjs from 'dayjs'
// import RakutenPlanIconVue from '../component/rakutenPlanIcon/RakutenPlanIcon.vue'

//  路由接收参数 platform_shop_code, cid_path：类目cid ，item_title, ad_type, date, sort_type,order_type
export default {
  components: {
    ConditionFrame,
    ResultFrame,
    ChartFrame,
    NTable,
    CategoryCascade,
    NSelect,
    ItemCompare,
    ItemNoticePanel
  },
  setup() {
    const route = useRoute()
    const state = reactive({
      market: route.query?.Cpage || 'rakuten',
      compareRef: null,
      typeList: [
        { label: $t('$shop_ads_not_limit'), value: '' },
        { label: $t('$shop_ads_web'), value: 1 },
        { label: $t('$shop_ads_email'), value: 3 },
        { label: $t('$shop_ads_search'), value: 2 }
      ],
      typeList1: [],
      conditionLoading: false,
      monthList: [],
      adType: '',
      adType1: '',
      date: route.query.date ? decodeURIComponent(route.query.date) : '',
      item_title: route.query.item_title
        ? decodeURIComponent(route.query.item_title)
        : '',
      platform_shop_code: route.query.platform_shop_code
        ? decodeURIComponent(route.query.platform_shop_code)
        : '',
      cidPath: route.query.cid_path
        ? decodeURIComponent(route.query.cid_path)
        : '',
      showCategory: true,
      screenWidth: window.innerWidth / 1218
    })
    onMounted(() => {
      window.onresize = () => {
        return (() => {
          state.screenWidth =
            window.innerWidth / 1218 ||
            document.documentElement.clientWidth / 1218 ||
            document.body.clientWidth / 1218
          getTableName()
        })()
      }
    })
    if (route.query.ad_type) {
      state.adType = route.query.ad_type.split('-')[0] * 1
      state.adType1 = route.query.ad_type.split('-')[1]
    } else {
      state.adType = ''
    }
    const monthRange = getLocal(state.market + 'shop-dateRange').monthRange
    const arr = getMonthsInRange(monthRange.start, monthRange.end)
    arr.forEach((item) => {
      state.monthList.push({ value: item, label: item })
    })
    state.monthList.unshift({ value: '', label: $t('$shop_last_month') })
    const params = reactive({
      cid_path: state.cidPath,
      date: state.date,
      item_keyword_like: state.item_title,
      platform_shop_codes: state.platform_shop_code
        ? [state.platform_shop_code]
        : [],
      market: state.market,
      ad_type: state.adType === '' ? '' : state.adType + '-' + state.adType1,
      sort_type: route.query?.sort_type || 'last_30_sales',
      order_type: route.query?.order_type || 'desc'
    })
    state.adsList1 = computed(() => {
      const arr = getAdTypeList(state.market, state.adType)
      return arr
    })
    watch(
      () => state.adType,
      (newVal, oldVal) => {
        state.adType1 = 'all'
      }
    )
    const defaultSort = ref({
      prop: params.sort_type,
      order: params.order_type === 'desc' ? 'descending' : 'ascending'
    })
    function getTableName() {
      state.tableData = []
      state.tableName = [
        // img 商品名 asin category 价格 广告出稿 包邮 在库 point (7 14 30) 评价 评分 出品者数 fba出品者数 追击 操作
        {
          label: $t('$itemName'),
          width: 80,
          render(h, scope) {
            return (
              <div class="img-div">
                <img
                  class="img-pointer"
                  src={scope.item_image}
                  width="60"
                  height="60"
                  onClick={() => addItem(scope)}
                />
              </div>
            )
          }
        },
        {
          label: $t('$itemName'),
          minWidth: 180,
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
          minWidth: 100,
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
          label: $t('$shop_last_new_price'),
          prop: 'price',
          minWidth: 50,
          align: 'right',
          sortable: 'custom',
          fitColumn: true
        },
        {
          label: $t('$shop_last_point'),
          prop: 'point',
          sortable: 'custom',
          align: 'right',
          width: 60,
          headerRender(h, scope) {
            if (state.market === 'rakuten') {
              return h(
                <span>
                  <span>{$t('$shop_last_point')}</span>
                  <Tooltip msg={$t('$shop_point_tooltip')}></Tooltip>
                </span>
              )
            } else {
              return h(
                <span>
                  <span>{$t('$shop_last_point')}</span>
                </span>
              )
            }
          },
          render(h, scope) {
            return h(
              <div>
                {' '}
                <span class={scope.superdeal_point > 0 ? 'shop-superDeal' : ''}>
                  {scope.superdeal_point > 0
                    ? scope.superdeal_point + $t('$pointUnit')
                    : scope.point !== ''
                    ? scope.point + $t('$pointUnit')
                    : ''}
                </span>
              </div>
            )
          }
        },
        {
          label: $t('$shop_last_sales_thound'),
          prop: 'last_total',
          children: [
            {
              label: $t('$7days'),
              children: [
                {
                  label: $t('$sales'),
                  prop: 'last_7_sales',
                  align: 'right',
                  sortable: 'custom',
                  width:
                    65 * state.screenWidth > 100 ? 100 : 65 * state.screenWidth,
                  fitColumn: true,
                  headerRender(h, scope) {
                    return (
                      <span>
                        <span>{$t('$sales')}</span>
                        <Tooltip
                          msg={
                            state.market === 'rakuten'
                              ? $t('$salesDescription7daysRakuten')
                              : state.market === 'yahoo'
                              ? $t('$salesDescription7daysYahoo')
                              : $t('$salesDescription7daysAmazon')
                          }
                        ></Tooltip>
                      </span>
                    )
                  }
                }
              ]
            },
            {
              label: $t('$14days'),
              children: [
                {
                  label: $t('$sales'),
                  prop: 'last_14_sales',
                  align: 'right',
                  width:
                    65 * state.screenWidth > 100 ? 100 : 65 * state.screenWidth,
                  sortable: 'custom',
                  fitColumn: true,
                  headerRender(h, scope) {
                    return (
                      <span>
                        <span>{$t('$sales')}</span>
                        <Tooltip
                          msg={
                            state.market === 'rakuten'
                              ? $t('$salesDescription14daysRakuten')
                              : state.market === 'yahoo'
                              ? $t('$salesDescription14daysYahoo')
                              : $t('$salesDescription14daysAmazon')
                          }
                        ></Tooltip>
                      </span>
                    )
                  }
                }
              ]
            },
            {
              label: $t('$30days'),
              children: [
                {
                  label: $t('$sales'),
                  prop: 'last_30_sales',
                  align: 'right',
                  width:
                    65 * state.screenWidth > 100 ? 100 : 65 * state.screenWidth,
                  sortable: 'custom',
                  fitColumn: true,
                  headerRender(h, scope) {
                    return (
                      <span>
                        <span>{$t('$sales')}</span>
                        <Tooltip
                          msg={
                            state.market === 'rakuten'
                              ? $t('$salesDescription30daysRakuten')
                              : state.market === 'yahoo'
                              ? $t('$salesDescription30daysYahoo')
                              : $t('$salesDescription30daysAmazon')
                          }
                        ></Tooltip>
                      </span>
                    )
                  }
                }
              ]
            }
          ]
        },
        {
          label: $t('$reviewNum2'),
          prop: 'review_num',
          align: 'right',
          width: 110,
          sortable: 'custom',
          fitColumn: true
        },
        {
          label: $t('$evaluation'),
          prop: 'review_rate',
          align: 'right',
          width: 100,
          sortable: 'custom',
          fitColumn: true
        },
        {
          prop: 'shop_count',
          minWidth: 120,
          label:
            params.date === ''
              ? $t('$shop_last_ads')
              : $t('$shop_detail_12') + params.date,
          headerRender(h, scope) {
            return h(
              <div class="b-flex-column">
                <span>
                  {params.date === ''
                    ? $t('$shop_last_ads')
                    : $t('$shop_detail_12')}
                </span>
                <span>{params.date === '' ? '' : params.date}</span>
              </div>
            )
          },
          render(h, scope) {
            return h(
              <div>
                {scope?.ads?.length > 0
                  ? scope?.ads?.map((item, index) => (
                      <AdIconVue
                        type={item.ads_type}
                        value={item.ads_num}
                        onClick={() => {
                          goToPath(
                            'itemAds',
                            scope,
                            item.main_type + '-' + item.ads_type
                          )
                        }}
                      ></AdIconVue>
                    ))
                  : ''}
              </div>
            )
          }
        },
        {
          label: $t('$operate'),
          width: 100,
          render(h, scope) {
            return h(
              <div>
                <span
                  class="shop-operate"
                  onClick={() => {
                    goToPath('adsAnalysis', scope)
                  }}
                >
                  {$t('$shop_ads')}
                </span>
                <span
                  class="shop-operate b-marginLeft5"
                  onClick={() => {
                    goToPath('itemAdd', scope)
                  }}
                >
                  {$t('$shop_add')}
                </span>
              </div>
            )
          }
        }
      ]
    }
    getTableName()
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
      apiFunc: getTopItemList,
      params,
      resultFunc: formatter
    })
    function formatter(data) {
      data.forEach((item, index) => {
        item.item_image = getSmallImg(state.market, item.item_image)
        item.price = numFormat(item.price)
        item.last_30_sales = item.last_30_sales
          ? numFormat((item.last_30_sales * 1) / 1000)
          : item.last_30_sales
        item.last_30_num = numFormat(item.last_30_num)
        item.last_14_sales = item.last_14_sales
          ? numFormat((item.last_14_sales * 1) / 1000)
          : item.last_14_sales
        item.last_14_num = numFormat(item.last_14_num)
        item.last_7_sales = item.last_7_sales
          ? numFormat((item.last_7_sales * 1) / 1000)
          : item.last_7_sales
        item.last_7_num = numFormat(item.last_7_num)
        item.review_num = numFormat(item.review_num)
        item.review_rate = item.review_rate
          ? numFormat(item.review_rate, 2)
          : item.review_rate
      })
      return data
    }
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
          '/marketing/get-top-item-list',
          info
        )
      } else if (type === 'search') {
        params.cid_path = state.cidPath
        // params.date = state.date
        params.date =
          state.date && state.date.length === 7
            ? state.date + '-01'
            : state.date
        params.item_keyword_like = state.item_title
        params.ad_type =
          state.adType === '' ? '' : state.adType + '-' + state.adType1
        queryData(1, true)
      }
    }
    function getCategory(category, flag) {
      if (!flag) {
        state.conditionLoading = true
      } else {
        state.cidPath = category
        state.conditionLoading = false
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
    function goToPath(type, code, adType) {
      if (type === 'index') {
        router.push({ name: 'shopList', query: { Cpage: state.market } })
      } else if (type === 'goBack') {
        params.cid_path = code
        state.showCategory = false
        state.cidPath = code
        nextTick(() => {
          state.showCategory = true
        })
        queryData(1, true)
      } else if (
        type === 'itemAds' ||
        type === 'itemAdd' ||
        type === 'adsAnalysis'
      ) {
        setShopSession(code.unique_item_code, code.item_title)
        console.log('試験')
        // dateのstateが年月のみの場合であるかどうか
        if (state.date && state.date.length === 8) {
          const startDate = state.date + '-01' || ''
          const monthEnd = dayjs(state.date).endOf('month').format('YYYY-MM-DD')
          // const monthEnd = stat
          state.dateEnd = monthEnd
          state.ruleForm.dateEnd = monthEnd
          router.push({
            name: type,
            query: filterParams({
              Cpage: state.market,
              unique_item_code: encodeURIComponent(code.unique_item_code),
              platform_shop_code: encodeURIComponent(state.platform_shop_code),
              ad_type: adType || '',
              date: startDate,
              endDate: monthEnd
            })
          })
        } else {
          router.push({
            name: type,
            query: filterParams({
              Cpage: state.market,
              unique_item_code: encodeURIComponent(code.unique_item_code),
              platform_shop_code: encodeURIComponent(state.platform_shop_code),
              ad_type: adType || ''
            })
          })
        }
      }
    }
    function headerMethod({ row, column, rowIndex, columnIndex }) {
      nextTick(() => {
        const x =
          document.getElementsByClassName('el-table__header')[0].rows[0].cells
        x[0].colSpan = 2
        x[1].style.display = 'none'
      })
    }
    function addItem(row) {
      state.compareRef.addItem(row)
    }
    function stopMove() {
      document.body.style.overflow = 'hidden'
    }
    function startMove() {
      document.body.style.overflow = 'auto'
    }
    function goToCompare() {
      router.push({
        name: 'shopItemCompare',
        query: {
          platform_shop_code: route.query.platform_shop_code,
          Cpage: route.query.Cpage
        }
      })
    }
    const submit = debounce(function () {
      // クエリパラメータにセット
      console.log('test search')
      // 年月のみ(ex `２024-09`)であるか判定
      if (state.date && state.date.length === 7) {
        // params.date = state.date
        // console.log('params.date', params.date)
        // router.replace({ date: state.date + '-01' })
        router.replace({
          query: {
            ...route.query,
            date: state.date + '-01'
          }
        })
      }
      getData('search', '')
    }, 500)

    const langStore = useStore()
    watch(
      () => langStore.state.lang.language,
      (newVal) => {
        getTableName()
      }
    )
    return {
      ...toRefs(state),
      loading,
      curPage,
      pageSize,
      tableData,
      tableTitle,
      totalNum,
      resData,
      defaultSort,
      getCategory,
      headerMethod,
      getData,
      stopMove,
      startMove,
      goToCompare,
      submit
    }
  }
}
</script>
<style lang="scss" scoped>
.notice-track2 {
  left: 11px !important;
  top: 637px !important;
}
</style>
