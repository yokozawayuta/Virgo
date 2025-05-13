<!-- 改名追跡中リスト，価格追跡中リスト 仅限乐天 雅虎，路由参数可以传入 type: price/title 类型 shop_title 店铺名 shop_url 店铺url  -->
<template>
  <div class="shop-content" @touchmove.prevent>
    <BannerLayout>
      <div class="shop-breadCrumb">
        <template v-for="(item, index) in breadCrumb" :key="index">
          <span class="split" v-if="index !== 0">></span>
          <span
            :class="
              index > 1 && index < breadCrumb.length - 1
                ? 'shop-hover-underline'
                : ''
            "
            @click="index === 2 ? goToPath('index') : ''"
          >
            {{ item.title }}
          </span>
        </template>
      </div>
    </BannerLayout>

    <Calculation
      :market="market"
      :syncLocal="true"
      @change="submit"
      classType="save-to-local-type"
    ></Calculation>
    <div class="shop-condition-content">
      <ConditionFrame icon="fas fa-sliders-h">
        <el-form class="shop-form" label-position="left" label-width="110px">
          <el-form-item prop="Col.prop" :label="$t('$trackType')">
            <NSelect
              v-model="type"
              :dataList="typeList"
              class="select-Width"
            ></NSelect>
          </el-form-item>
          <el-form-item prop="Col.prop" :label="$t('$shopName')">
            <el-input v-model="shopTitle" class="shop-input"></el-input>
          </el-form-item>
          <el-form-item prop="Col.prop" :label="$t('$shop_url')">
            <el-input v-model="shopUrl" class="shop-input"></el-input>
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
        >
          <template #title>
            <font-awesome-icon :icon="['fas', 'th-list']" class="b-mr-10" />
            {{ tableTitle }}
          </template>
          <template #btns>
            <div
              v-if="getAllAuth('Download')"
              class="margin-right20 b-flex b-align-center"
            >
              <span
                @click.stop="showDialog = true"
                class="compare-item b-flex b-align-center"
              >
                {{ $t('$wayOfCompareItems') }}
              </span>

              <NButton
                colorType="white"
                class="btn"
                @click.stop="getData('download', 'xls')"
              >
                <q-icon class="fas fa-download q-mr-xs"></q-icon>
                XLS DL
              </NButton>

              <NButton
                colorType="white"
                class="btn"
                @click.stop="getData('download', 'csv')"
              >
                <q-icon class="fas fa-download q-mr-xs"></q-icon>
                CSV DL
              </NButton>
            </div>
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
            <div class="shop-pagination-content" v-if="tableData.length > 0">
              <el-pagination
                background
                layout="prev, pager, next"
                :total="totalNum"
                v-model:current-page="curPage"
                @current-change="handleCurrentChange"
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
      <ItemCompare
        :isShop="true"
        ref="compareRef"
        @compare="goToCompare"
      ></ItemCompare>
      <ItemNoticePanel
        v-if="tableData.length > 0"
        class="notice-track"
      ></ItemNoticePanel>
    </div>
  </div>
</template>
<script>
import {
  reactive,
  toRefs,
  ref,
  computed,
  nextTick,
  onMounted,
  watch
} from 'vue'
import { useRouter } from 'vue-router'
import { useStore } from 'vuex'

import { debounce } from 'lodash'

import ItemCompareDialog from './compare/ItemCompareDialog.vue'
import AddBtnVue from './component/addBtn.vue'
import ItemCompare from './list/compare/itemCompare.vue'

import { getItemListTrack } from '@/api/shop/shop.js'
import { $t } from '@/boot/i18n'
import Calculation from '@/components/Calculation'
import ChartFrame from '@/components/ChartFrame'
import ConditionFrame from '@/components/ConditionFrame'
import NButton from '@/components/NButton'
import NTable from '@/components/NTable'
import ResultFrame from '@/components/ResultFrame'
import Tooltip from '@/components/Tooltip.vue'
import NSelect from '@/components/form/NSelect.vue'
import { ItemNoticePanel } from '@/components/pages/item/'
import BannerLayout from '@/layouts/BannerLayout.vue'
import router from '@/router/index.js'
import store from '@/store/index.js'
import { setShopSession } from '@/util'
import { NDownLoad } from '@/util/download'
import { getSmallImg } from '@/util/getSmallImg.js'
import { useMixPagination } from '@/util/mixPagination.js'
import { numFormat } from '@/util/numFormat'

export default {
  name: 'ItemChangeNameOrPrice',
  components: {
    ConditionFrame,
    ResultFrame,
    ChartFrame,
    NTable,
    NSelect,
    NButton,
    ItemCompareDialog,
    ItemCompare,
    ItemNoticePanel,
    Calculation,
    BannerLayout
  },
  setup() {
    const route = useRouter()
    const state = reactive({
      breadCrumb: [],
      type: route.currentRoute.value.query?.type || 'price',
      showDialog: false,
      market: route.currentRoute.value.query?.Cpage || 'rakuten',
      typeList: [],
      tableName: [],
      compareRef: null,
      shopUrl: route.currentRoute.value.query?.shop_url || '',
      shopTitle: route.currentRoute.value.query?.shop_title || '',
      cidPath: route.currentRoute.value.query?.cid_path
        ? decodeURIComponent(route.currentRoute.value.query.cid_path)
        : '',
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
      initTypeList()
    })

    if (state.market !== 'rakuten' && state.market !== 'yahoo') {
      // 权限判断
      router.push({ name: 'error' })
    }

    const initTypeList = () => {
      state.typeList = [
        { value: 'price', label: $t('$trend_index9') },
        { value: 'title', label: $t('$shop_change_name') }
      ]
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
    const params = reactive({
      cid_path: state.cidPath,
      market: state.market,
      shop_url: state.shopUrl,
      shop_title: state.shopTitle,
      track_type: state.type,
      sort_type: 'last_30_sales',
      order_type: 'desc'
    })
    const defaultSort = ref({
      prop: 'last_30_sales',
      order: 'descending'
    })
    function getTableName() {
      state.tableName = [
        {
          label: $t('$shopName'),
          width: 80 * state.screenWidth > 120 ? 120 : 80 * state.screenWidth,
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
          minWidth: 150,
          render(h, scope) {
            return (
              <div class="table-title line-clamp-4">
                <a
                  target="_blank"
                  title={scope.item_title}
                  href={scope.item_url}
                  v-html={scope.item_title}
                ></a>
              </div>
            )
          }
        },
        {
          label: $t('$category'),
          minWidth: 90,
          render(h, scope) {
            return h(
              <div class="table-category">
                {scope.category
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
          label: state.market === 'amazon' ? $t('$price3') : $t('$price2'),
          prop: 'price',
          align: 'right',
          width: 50 * state.screenWidth > 70 ? 70 : 50 * state.screenWidth,
          sortable: 'custom',
          fitColumn: true
        },
        {
          label: $t('$freePostage'),
          prop: 'free_postage',
          width: 30,
          render(h, scope) {
            return h(
              <div>
                {' '}
                <span
                  class={
                    scope.free_postage > 0 ? 'postage-red' : 'postage-blue'
                  }
                >
                  {scope.free_postage > 0
                    ? $t('$isFreePostage')
                    : $t('$notFreePostage')}
                </span>
              </div>
            )
          }
        },
        {
          label: $t('$inventory'),
          prop: 'has_inventory',
          width: 30,
          render(h, scope) {
            return h(
              <div>
                {' '}
                <span
                  class={
                    scope.has_inventory > 0 ? 'postage-green' : 'postage-red'
                  }
                >
                  {scope.has_inventory > 0
                    ? $t('$isInventory')
                    : $t('$notInventory')}
                </span>
              </div>
            )
          }
        },
        {
          label: $t('$point'),
          prop: 'point',
          width: 50,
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
          label: $t('$lastSaleAll'),
          prop: 'last_total',
          children: [
            {
              label: $t('$7days'),
              prop: 'last_7',
              headerRender(h, scope) {
                return (
                  <span class="flex-container">
                    <span>{$t('$7days')}</span>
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
              },
              children: [
                {
                  label: $t('$sales'),
                  prop: 'last_7_sales',
                  sortable: 'custom',
                  align: 'right',
                  width:
                    50 * state.screenWidth > 70 ? 70 : 50 * state.screenWidth,
                  fitColumn: true
                },
                {
                  label: $t('$quantity'),
                  prop: 'last_7_num',
                  sortable: 'custom',
                  align: 'right',
                  width:
                    50 * state.screenWidth > 70 ? 70 : 50 * state.screenWidth,
                  fitColumn: true
                }
              ]
            },
            {
              label: $t('$14days'),
              prop: 'last_14',
              align: 'right',
              headerRender(h, scope) {
                return (
                  <span class="flex-container">
                    <span>{$t('$14days')}</span>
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
              },
              children: [
                {
                  label: $t('$sales'),
                  prop: 'last_14_sales',
                  align: 'right',
                  width:
                    50 * state.screenWidth > 70 ? 70 : 50 * state.screenWidth,
                  sortable: 'custom',
                  fitColumn: true
                },
                {
                  label: $t('$quantity'),
                  align: 'right',
                  prop: 'last_14_num',
                  width:
                    50 * state.screenWidth > 70 ? 70 : 50 * state.screenWidth,
                  sortable: 'custom',
                  fitColumn: true
                }
              ]
            },
            {
              label: $t('$30days'),
              prop: 'last_30',
              headerRender(h, scope) {
                return (
                  <span class="flex-container">
                    <span>{$t('$30days')}</span>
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
              },
              children: [
                {
                  label: $t('$sales'),
                  prop: 'last_30_sales',
                  align: 'right',
                  width:
                    50 * state.screenWidth > 70 ? 70 : 50 * state.screenWidth,
                  sortable: 'custom',
                  fitColumn: true
                },
                {
                  label: $t('$quantity'),
                  prop: 'last_30_num',
                  align: 'right',
                  width:
                    50 * state.screenWidth > 70 ? 70 : 50 * state.screenWidth,
                  sortable: 'custom',
                  fitColumn: true
                }
              ]
            }
          ]
        },
        {
          label: $t('$reviewNum2'),
          prop: 'review_num',
          align: 'right',
          width: 50,
          sortable: 'custom',
          fitColumn: true
        },
        {
          label: $t('$evaluation'),
          prop: 'review_rate',
          align: 'right',
          width: 30,
          sortable: 'custom',
          fitColumn: true
        },
        {
          label: $t('$track'),
          width: 70 * state.screenWidth > 90 ? 90 : 70 * state.screenWidth,
          render(h, scope) {
            if (state.type === 'price') {
              return h(
                <div>
                  <AddBtnVue
                    value={scope.has_notice_price}
                    unique_item_code={scope.unique_item_code}
                    type="price"
                    market={state.market}
                    platform_shop_code={scope.platform_shop_code}
                    key={scope.unique_item_code}
                    onCallback={($event) =>
                      reload('price', scope.unique_item_code, $event)
                    }
                  ></AddBtnVue>
                </div>
              )
            } else {
              return h(
                <div>
                  <AddBtnVue
                    value={scope.has_notice_title}
                    unique_item_code={scope.unique_item_code}
                    type="title"
                    market={state.market}
                    platform_shop_code={scope.platform_shop_code}
                    key={scope.unique_item_code}
                    onCallback={($event) =>
                      reload('title', scope.unique_item_code, $event)
                    }
                  ></AddBtnVue>
                </div>
              )
            }
          }
        },
        {
          label: $t('$operate'),
          width: 50 * state.screenWidth > 60 ? 60 : 50 * state.screenWidth,
          render(h, scope) {
            let ref = ''
            if (state.market === 'amazon') {
              ref = `${process.env.BASEURL}/v/shop/amazonDetail?Cpage=${state.market}&platform_shop_code=${scope.platform_shop_code}&unique_item_code=${scope.unique_item_code}`
            } else {
              ref = `${process.env.BASEURL}/v/shop/shopItemDetail?Cpage=${
                state.market
              }&platform_shop_code=${encodeURIComponent(
                scope.platform_shop_code
              )}&unique_item_code=${encodeURIComponent(
                scope.unique_item_code
              )}&type_local=${state.type}&item_code=${
                scope.item_code
              }&form=shop`
            }
            return h(() => [
              h(
                'a',
                {
                  class: 'shop-operate',
                  href: ref,
                  target: ''
                },
                $t('$shop_operate')
              )
            ])
          }
        }
      ]
      if (state.market === 'yahoo') {
        state.tableName.splice(6, 1)
      }
    }
    getTableName()
    state.breadCrumb = computed(() => {
      return [
        {
          title: state.market.replace(
            state.market[0],
            state.market[0].toUpperCase()
          )
        },
        { title: $t('$stat_shopAnalysis') },
        { title: $t('$shop_all') },
        {
          title:
            params.track_type === 'price'
              ? $t('$trend_index9')
              : $t('$shop_change_name')
        }
      ]
    })
    const {
      loading,
      curPage,
      pageSize,
      result: tableData,
      totalNum,
      resData,
      queryData,
      totalData
    } = useMixPagination({
      step: 10,
      apiFunc: getItemListTrack,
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
        item.shop_count = numFormat(item.shop_count)
        item.shop_fba_count = numFormat(item.shop_fba_count)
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
          '/shop/get-item-list-track',
          info
        )
      } else if (type === 'search') {
        state.cidPath = ''
        params.cid_path = ''
        params.platform_shop_codes = state.shops
        params.track_type = state.type
        params.shop_title = state.shopTitle
        params.shop_url = state.shopUrl
        queryData(1, true)
        getTableName()
      }
    }
    function headerMethod({ row, column, rowIndex, columnIndex }) {
      nextTick(() => {
        const x =
          document.getElementsByClassName('el-table__header')[0].rows[0].cells
        x[1].colSpan = 2
        x[2].style.display = 'none'
      })
    }
    function goToPath(type, code) {
      if (type === 'index') {
        router.push({ name: 'shopList', query: { Cpage: state.market } })
      } else if (type === 'goBack') {
        params.cid_path = code
        queryData(1, true)
      } else if (type === 'detail') {
        setShopSession(code.unique_item_code, code.item_title)
        setShopSession(code.platform_shop_code, code.shop_title)
        if (state.market === 'amazon') {
          router.push({
            name: 'amazonDetail',
            query: {
              Cpage: state.market,
              unique_item_code: encodeURIComponent(code.unique_item_code),
              platform_shop_code: encodeURIComponent(state.platform_shop_code)
            }
          })
        } else {
          router.push({
            name: 'shopItemDetail',
            query: {
              Cpage: state.market,
              unique_item_code: code.unique_item_code,
              platform_shop_code: code.platform_shop_code,
              type_local: state.type,
              item_code: code.item_code,
              form: 'shop'
            }
          })
        }
      } else {
        router.push({
          name: 'index',
          query: { Cpage: state.market, unique_item_code: code }
        })
      }
    }
    function getAllAuth(auth) {
      return store.getters['example/getAllAuth'](auth)
    }
    function addItem(row) {
      state.compareRef.addItem(row)
    }
    function reload(type, code, flag) {
      totalData.value.forEach((item) => {
        if (item.unique_item_code === code) {
          if (type === 'price') {
            item.has_notice_price = flag
          } else {
            item.has_notice_ptitle = flag
          }
        }
      })
    }
    function goToCompare() {
      router.push({
        name: 'shopItemCompare',
        query: { type: params.track_type }
      })
    }
    function handleCurrentChange() {
      state.cidPath = params.cid_path
      state.type = params.track_type
      state.shopTitle = params.shop_title
      state.shopUrl = params.shop_url
    }
    const submit = debounce(function () {
      getData('search', '')
    }, 500)

    const langStore = useStore()
    watch(
      () => langStore.state.lang.language,
      () => {
        getTableName()
        initTypeList()
      }
    )

    return {
      ...toRefs(state),
      loading,
      curPage,
      pageSize,
      tableData,
      totalNum,
      resData,
      tableTitle,
      defaultSort,
      getData,
      goToPath,
      headerMethod,
      getAllAuth,
      goToCompare,
      handleCurrentChange,
      submit
    }
  }
}
</script>
<style lang="scss" scoped>
.notice-track {
  left: 109px !important;
  top: 596px !important;
}

.btn {
  margin-left: 3px;
}
</style>
