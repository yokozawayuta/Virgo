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
      <el-form-item
        prop="Col.prop"
        :label="$t('$shop_item_codes')"
        v-if="market === 'rakuten' || market === 'yahoo'"
      >
        <el-input v-model="itemCode" class="shop-input"></el-input>
      </el-form-item>
      <el-form-item prop="Col.prop" :label="$t('$itemName')">
        <el-input
          v-model="itemTitle"
          class="shop-input"
          :placeholder="market === 'amazon' ? $t('$shop_placeholder_asin') : ''"
        ></el-input>
      </el-form-item>
      <span @click="submit" class="shop-search">
        {{ $t('$search') }}
      </span>
    </el-form>
  </ConditionFrame>
  <div class="margin-collapse"></div>
  <ResultFrame>
    <ChartFrame :chartId="chartId" @resize="resize" class="n-margin-bottom20">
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
        <div class=".shop-pagination-content" v-if="tableData.length > 0">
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
    :class="market === 'amazon' ? 'notice-track2' : 'notice-track1'"
  ></ItemNoticePanel>
</template>
<script>
import { computed, reactive, toRefs, ref, nextTick, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useStore } from 'vuex'

import { debounce } from 'lodash'

import ItemCompareDialog from '../compare/ItemCompareDialog.vue'
import AddBtnVue from '../component/addBtn.vue'
import ItemCompare from '../list/compare/itemCompare.vue'

import { getItemList } from '@/api/shop/shop.js'
import { $t } from '@/boot/i18n'
import CategoryCascade from '@/components/CategoryCascade.vue'
import ChartFrame from '@/components/ChartFrame'
import ConditionFrame from '@/components/ConditionFrame'
import NButton from '@/components/NButton'
import NTable from '@/components/NTable'
import ResultFrame from '@/components/ResultFrame'
import Tooltip from '@/components/Tooltip.vue'
import { ItemNoticePanel } from '@/components/pages/item/'
import router from '@/router/index.js'
import store from '@/store/index.js'
import { setShopSession } from '@/util'
import { NDownLoad } from '@/util/download'
import { getSmallImg } from '@/util/getSmallImg.js'
import { useMixPagination } from '@/util/mixPagination.js'
import { numFormat } from '@/util/numFormat'

//  路由接收参数 platform_shop_code ： 店铺code cid_path：类目cid ，itemCode：商品番号也就是商品的code，商品名：item_title, sort_type,order_type
export default {
  components: {
    ConditionFrame,
    ResultFrame,
    ChartFrame,
    NTable,
    ItemCompareDialog,
    NButton,
    CategoryCascade,
    ItemCompare,
    ItemNoticePanel
  },
  setup() {
    const route = useRoute()
    const state = reactive({
      market: route.query?.Cpage || 'rakuten',
      showDialog: false,
      compareRef: null,
      conditionLoading: false,
      platform_shop_code: route.query.platform_shop_code
        ? decodeURIComponent(route.query.platform_shop_code)
        : '',
      cidPath: route.query.cid_path
        ? decodeURIComponent(route.query.cid_path)
        : '',
      itemCode: route.query.item_code
        ? decodeURIComponent(route.query.item_code)
        : '',
      itemTitle: route.query.item_title
        ? decodeURIComponent(route.query.item_title)
        : '',
      showCategory: true,
      screenWidth: window.innerWidth / 1218
    })
    const params = reactive({
      cid_path: state.cidPath,
      item_keyword_like: state.itemTitle,
      item_code: state.itemCode,
      platform_shop_codes: state.platform_shop_code
        ? [state.platform_shop_code]
        : [],
      market: state.market,
      sort_type: route.query?.sort_type || 'last_30_sales',
      order_type: route.query?.order_type || 'desc'
    })
    const defaultSort = ref({
      prop: params.sort_type,
      order: params.order_type === 'desc' ? 'descending' : 'ascending'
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
    function getTableName() {
      state.tableName = [
        // img 商品名 asin category 价格 广告出稿 包邮 在库 point (7 14 30) 评价 评分 出品者数 fba出品者数 追击 操作
        {
          label: $t('$itemName'),
          width: 80,
          render(h, scope) {
            return h(
              'div',
              { class: 'img-div' },
              [
                h(
                  'img',
                  {
                    class: 'img-pointer',
                    src: scope.item_image,
                    width: '60',
                    height: '60',
                    onClick: () => {
                      addItem(scope)
                    }
                  }
                )
              ]
            )
          }
        },
        {
          label: $t('$itemName'),
          width: 'auto',
          minWidth: 140,
          render(h, scope) {
            return h(
              'div',
              {
                class: 'table-title line-clamp-4'
              },
              [
                h(
                  'a',
                  {
                    target: '_blank',
                    title: scope.item_title,
                    href: scope.item_url
                  },
                  scope.item_title
                )
              ]
            )
          }
        },
        {
          label: $t('$asin'),
          prop: 'asin',
          minWidth: 100,
          fitColumn: true
        },
        {
          label: $t('$category'),
          width: 80 * (state.screenWidth > 1 ? state.screenWidth + 0.7 : 1),
          render(h, scope) {
            return h(
              'div',
              {
                class: 'table-category'
              },
              scope?.category
                ? Object.keys(scope?.category)?.map((item, index) =>
                    h(
                      'span',
                      [
                        index > 0 ? h('span', { class: 'red' }, '»') : null,
                        h(
                          'span',
                          {
                            class: 'table-title',
                            onClick: () => {
                              goToPath('category', item)
                            }
                          },
                          scope?.category[item]
                        ),
                      ]
                    )
                  )
                : ''
            )
          }
        },
        {
          prop: 'price',
          width: 50,
          sortable: 'custom',
          align: 'right',
          fitColumn: true,
          headerRender(h, scope) {
            const spanContent = h('span', null, state.market === 'amazon' ? $t('$price4') : $t('$price2'))

            if (state.market === 'amazon') {
              return h(
                'span',
                {
                  class: 'table-header'
                },
                [
                  spanContent,
                  h(
                    Tooltip,
                    {
                      msg: $t('$shop_price_tooltip')
                    }
                  )
                ]
              )
            } else {
              return h(
                'span',
                {
                  class: 'table-header'
                },
                [
                  spanContent
                ]
              )
            }
          }
        },
        {
          label: $t('$advertise'),
          prop: 'has_ads',
          width: 30,
          render(h, scope) {
            return h(
              'div',
              {},
              [
                h(
                  'span',
                  {
                    class: scope.has_ads > 0
                      ? 'postage-orange'
                      : ''
                  },
                  scope.has_ads > 0
                    ? $t('$isInventory')
                    : ''
                )
              ]
            )
          }
        },
        {
          label: $t('$freePostage'),
          prop: 'free_postage',
          width: 30,
          render(h, scope) {
            return h(
              'div',
              [
                h(
                  'span',
                  {
                    class: scope.free_postage > 0
                      ? 'postage-red'
                      : 'postage-blue'
                  },
                  scope.free_postage > 0
                    ? $t('$isFreePostage')
                    : $t('$notFreePostage')
                )
              ]
            )
          }
        },
        {
          label: $t('$inventory'),
          prop: 'has_inventory',
          width: 30,
          render(h, scope) {
            return h(
              'div',
              null,
              [
                h(
                  'span',
                  {
                    class: scope.has_inventory > 0
                      ? 'postage-green'
                      : 'postage-red'
                  },
                  scope.has_inventory > 0
                    ? $t('$isInventory')
                    : $t('$notInventory')
                )
              ]
            )
          }
        },
        {
          label: $t('$point'),
          prop: 'point',
          width: 50,
          sortable: 'custom',
          headerRender(h, _) {
            if (state.market === 'rakuten') {
              return h(
                'span',
                {
                  class: 'table-header'
                },
                [
                  h(
                    'span',
                    null,
                    $t('$point')
                  ),
                  h(
                    Tooltip,
                    {
                      msg: $t('$shop_point_tooltip')
                    }
                  )
                ]
              )
            } else {
              return h(
                'span',
                {
                  class: 'table-header'
                },
                [
                  h(
                    'span',
                    null,
                    $t('$point')
                  )
                ]
              )
            }
          },
          render(h, scope) {
            return h(
              'div',
              null,
              [
                h(
                  'span',
                  null,
                  scope.point !== ''
                    ? scope.point + $t('$pointUnit')
                    : ''
                )
              ]
            )
          }
        },
        {
          label: $t('$lastSaleAll'),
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
                    60 * state.screenWidth > 80 ? 80 : 60 * state.screenWidth,
                  fitColumn: true,
                  headerRender(h, scope) {
                    return h(
                      'span',
                      [
                        h(
                          'span',
                          [$t('$sales')]
                        ),
                        h(
                          Tooltip,
                          {
                            msg:
                              state.market === 'rakuten'
                                ? $t('$salesDescription7daysRakuten')
                                : state.market === 'yahoo'
                                  ? $t('$salesDescription7daysYahoo')
                                  : $t('$salesDescription7daysAmazon')
                          }
                        )
                      ]
                    )
                  }
                },
                {
                  label: $t('$quantity'),
                  prop: 'last_7_num',
                  align: 'right',
                  sortable: 'custom',
                  width: 70,
                  fitColumn: true
                }
              ]
            },
            {
              label: $t('$14days'),
              children: [
                {
                  label: $t('$sales'),
                  align: 'right',
                  prop: 'last_14_sales',
                  width:
                    60 * state.screenWidth > 80 ? 80 : 60 * state.screenWidth,
                  sortable: 'custom',
                  fitColumn: true,
                  headerRender(h, _) {
                    return h(
                      'span',
                      [
                        h(
                          'span',
                          [$t('$sales')]
                        ),
                        h(
                          Tooltip,
                          {
                            msg:
                              state.market === 'rakuten'
                                ? $t('$salesDescription14daysRakuten')
                                : state.market === 'yahoo'
                                ? $t('$salesDescription14daysYahoo')
                                : $t('$salesDescription14daysAmazon')
                          }
                        )
                      ]
                    )
                  }
                },
                {
                  label: $t('$quantity'),
                  align: 'right',
                  prop: 'last_14_num',
                  width: 70,
                  sortable: 'custom',
                  fitColumn: true
                }
              ]
            },
            {
              label: $t('$30days'),
              width: 100,
              children: [
                {
                  label: $t('$sales'),
                  align: 'right',
                  prop: 'last_30_sales',
                  width:
                    60 * state.screenWidth > 80 ? 80 : 60 * state.screenWidth,
                  sortable: 'custom',
                  fitColumn: true,
                  headerRender(h, scope) {
                    return h(
                      'span',
                      [
                        h(
                          'span',
                          [$t('$sales')]
                        ),
                        h(
                          Tooltip,
                          {
                            msg:
                              state.market === 'rakuten'
                                ? $t('$salesDescription30daysRakuten')
                                : state.market === 'yahoo'
                                  ? $t('$salesDescription30daysYahoo')
                                  : $t('$salesDescription30daysAmazon')
                          }
                        )
                      ]
                    )
                  }
                },
                {
                  label: $t('$quantity'),
                  prop: 'last_30_num',
                  align: 'right',
                  width: 70,
                  sortable: 'custom',
                  fitColumn: true
                }
              ]
            }
          ],
          width: 540
        },
        {
          label: $t('$reviewNum2'),
          align: 'right',
          prop: 'review_num',
          width: 60,
          sortable: 'custom',
          fitColumn: true
        },
        {
          label: $t('$evaluation'),
          align: 'right',
          prop: 'review_rate',
          width: 50,
          sortable: 'custom',
          fitColumn: true
        },
        {
          prop: 'shop_count',
          align: 'right',
          width: 40 * state.screenWidth > 60 ? 60 : 40 * state.screenWidth,
          fitColumn: true,
          headerRender(h, _) {
            return h(
              'div',
              [
                $t('$visitors1') + ' ',
                h(
                  'p',
                  {
                    style: {
                      marginBottom: '0px'
                    }
                  },
                  $t('$visitors2')
                )
              ]
            )
          }
        },
        {
          prop: 'shop_fba_count',
          align: 'right',
          fitColumn: true,
          width: 40 * state.screenWidth > 60 ? 60 : 40 * state.screenWidth,
          headerRender(h, _) {
            return h(
              'div',
              [
                h(
                  'span',
                  $t('$fba')
                ),
                h(
                  'p',
                  { style: { marginBottom: '0px' } },
                  $t('$visitors')
                )
              ]
            )
          }
        },
        {
          label: $t('$track'),
          width: 70,
          render(h, scope) {
            return h(
              'div',
              [
                h(
                  AddBtnVue,
                  {
                    value: scope.has_notice_title,
                    unique_item_code: scope.unique_item_code,
                    type: 'title',
                    market: state.market,
                    platform_shop_code: state.platform_shop_code,
                    key: scope.unique_item_code,
                    onCallback: ($event) => reload('price', scope.unique_item_code, $event)
                  }
                ),
                h(
                  AddBtnVue,
                  {
                    value: scope.has_notice_price,
                    unique_item_code: scope.unique_item_code,
                    type: 'price',
                    market: state.market,
                    platform_shop_code: state.platform_shop_code,
                    key: scope.unique_item_code,
                    onCallback: ($event) => reload('price', scope.unique_item_code, $event)
                  }
                )
              ]
            )
          }
        },
        {
          label: $t('$operate'),
          width: 60,
          render(h, scope) {
            const ref = state.market === 'amazon'
              ? `${process.env.BASEURL}/v/shop/amazonDetail?Cpage=${
                  state.market
                }&platform_shop_code=${encodeURIComponent(
                  state.platform_shop_code
                )}&unique_item_code=${encodeURIComponent(
                  scope.unique_item_code
                )}`
              : `${process.env.BASEURL}/v/shop/shopItemDetail?Cpage=${
                  state.market
                }&platform_shop_code=${encodeURIComponent(
                  state.platform_shop_code
                )}&unique_item_code=${encodeURIComponent(
                  scope.unique_item_code
                )}&item_code=${
                  scope.item_code
                }&form=shop`

            return h(
              'a',
              {
                class: 'shop-operate',
                href: ref,
                target: ''
              },
              $t('$shop_operate')
            )
          }
        }
      ]
      if (state.market === 'rakuten') {
        state.tableName.splice(2, 1)
        state.tableName.splice(11, 2)
      }
      if (state.market === 'yahoo') {
        state.tableName.splice(2, 1)
        state.tableName.splice(6, 1)
        state.tableName.splice(9, 2)
      }
      if (state.market === 'amazon') {
        state.tableName.splice(6, 3)
        state.tableName.splice(11, 1)
      }
    }
    getTableName()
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
      queryData,
      totalData
    } = useMixPagination({
      step: 10,
      apiFunc: getItemList,
      params,
      resultFunc: formatter
    })
    function formatter(data) {
      data.forEach((item, index) => {
        item.item_image = getSmallImg(state.market, item.item_image)
        item.price = numFormat(item.price)
        item.last_30_sales =
          item.last_30_sales * 1
            ? numFormat((item.last_30_sales * 1) / 1000)
            : '-'
        item.last_30_num =
          item.last_30_num * 1 ? numFormat(item.last_30_num) : '-'
        item.last_14_sales =
          item.last_14_sales * 1
            ? numFormat((item.last_14_sales * 1) / 1000)
            : '-'
        item.last_14_num =
          item.last_14_num * 1 ? numFormat(item.last_14_num) : '-'
        item.last_7_sales =
          item.last_7_sales * 1
            ? numFormat((item.last_7_sales * 1) / 1000)
            : '-'
        item.last_7_num = item.last_7_num * 1 ? numFormat(item.last_7_num) : '-'
        item.review_num = numFormat(item.review_num)
        item.review_rate = numFormat(item.review_rate, 2)
        item.shop_count = numFormat(item.shop_count)
        item.shop_fba_count =
          item.shop_fba_count * 1 ? numFormat(item.shop_fba_count) : '-'
      })
      return data
    }
    function getCategory(category, flag) {
      if (!flag) {
        state.conditionLoading = true
      } else {
        state.conditionLoading = false
        state.cidPath = category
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
    function goToPath(type, code) {
      if (type === 'category') {
        params.cid_path = code
        state.showCategory = false
        state.cidPath = code
        nextTick(() => {
          state.showCategory = true
        })

        queryData(1, true)
      } else if (type === 'itemDetail') {
        setShopSession(code.unique_item_code, code.item_title)
        setShopSession(state.platform_shop_code, code.shop_title)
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
              platform_shop_code: state.platform_shop_code,
              item_code: code.item_code,
              form: 'shop'
            }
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
    function getData(type, info) {
      if (type === 'order') {
        params.sort_type = info.prop
        params.order_type = info.order === 'descending' ? 'desc' : 'asc'
        defaultSort.value.prop = info.prop
        defaultSort.value.order = info.order
        queryData(1, true)
      } else if (type === 'download') {
        NDownLoad({ ...params, dl_type: info }, '/shop/get-item-list', info)
      } else if (type === 'search') {
        params.cid_path = state.cidPath
        params.item_keyword_like = state.itemTitle
        params.item_code = state.itemCode
        queryData(1, true)
      }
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
        query: {
          platform_shop_code: route.query.platform_shop_code,
          Cpage: route.query.Cpage
        }
      })
    }
    function handleCurrentChange() {
      state.showCategory = false
      state.cidPath = params.cid_path
      state.itemTitle = params.item_keyword_like
      state.itemCode = params.item_code
      nextTick(() => {
        state.showCategory = true
      })
    }
    const submit = debounce(function () {
      getData('search', '')
    }, 500)

    const langStore = useStore()
    watch(
      () => langStore.state.lang.language,
      () => getTableName()
    )

    return {
      ...toRefs(state),
      getAllAuth,
      loading,
      curPage,
      pageSize,
      tableData,
      tableTitle,
      totalNum,
      resData,
      defaultSort,
      getData,
      getCategory,
      headerMethod,
      goToCompare,
      handleCurrentChange,
      submit
    }
  }
}
</script>
<style lang="scss" scoped>
.notice-track1 {
  left: 11px !important;
  top: 600px !important;
}

.notice-track2 {
  left: 11px !important;
  top: 560px !important;
}

.btn {
  margin-left: 3px;
}
</style>
