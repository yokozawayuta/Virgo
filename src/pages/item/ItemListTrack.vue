<template>
  <div class="stat-breadCrumb">
    <template v-for="(item, index) in breadCrumb" :key="index">
      <span class="split" v-if="index !== 0">></span>
      <span
        :class="index > 1 && index < breadCrumb.length - 1 ? 'blue' : ''"
        @click="
          index > 1 && index < breadCrumb.length - 1 ? changeFolder() : ''
        "
      >
        {{ item }}
      </span>
    </template>
  </div>
  <div class="content">
    <ResultFrame>
      <ChartFrame
        :chartId="chartId"
        @resize="resize"
        class="n-margin-bottom20"
        :collapse="true"
      >
        <template #title>
          <q-icon
            name="fa fa-fw aj_panel-header-icon-primary fa-th-list"
          ></q-icon>
        </template>
        <template #btns>
          <div v-if="getAllAuthPro('CsvDownload')" class="margin-right20">
            <span @click.stop="showDialog = true" class="compare-item">
              {{ $t('$wayOfCompareItems') }}
            </span>
            <NormalBtn
              class="btn margin-right20"
              label="XLS DL"
              iconLeft="fas fa-download"
              @click.stop="getItemData('download', 'xls')"
            ></NormalBtn>
            <NormalBtn
              class="btn"
              label="CSV DL"
              iconLeft="fas fa-download"
              @click.stop="getItemData('download', 'csv')"
            ></NormalBtn>
          </div>
        </template>
        <template #content>
          <NTable
            border
            :tableName="tableName"
            :defaultSort="defaultSort"
            :tableData="tableData"
            @changeSort="getItemData('order', $event)"
          ></NTable>
        </template>
      </ChartFrame>
    </ResultFrame>
  </div>
  <div class="pagination-content">
    <el-pagination
      background
      layout="prev, pager, next"
      :total="totalNum"
      v-model:current-page="curPage"
      :pageSize="pageSize"
      class="b-justify-end q-mt-md"
    />
  </div>
  <ItemCompareDialog
    v-model="showDialog"
    @callback="showDialog = false"
  ></ItemCompareDialog>
</template>

<script>
import ResultFrame from 'src/components/ResultFrame'
import ChartFrame from 'src/components/ChartFrame'
import NTable from 'src/components/NTable'
import ItemCompareDialog from './compare/ItemCompareDialog.vue'
import NormalBtn from 'src/components/NormalBtn.vue'
import { reactive, toRefs, ref } from 'vue'
import { useRouter } from 'vue-router'
import { numFormat } from 'src/util/numFormat'
import dayjs from 'dayjs'
import { $t } from 'src/boot/i18n'
import { getItemList } from 'src/api/item'
import { useMixPagination } from 'src/util/mixPagination.js'
import { NDownLoad } from 'src/util/download'
import Tooltip from 'src/components/Tooltip.vue'
import { getSmallImg } from 'src/util/getSmallImg.js'
import router from 'src/router/index.js'
import store from 'src/store/index.js'
import AddBtnVue from './component/addBtn.vue'

export default {
  components: { ResultFrame, ChartFrame, NormalBtn, NTable, ItemCompareDialog },
  setup() {
    const route = useRouter()
    const resize = () => {
      //
    }
    const state = reactive({
      chartId: 'itemTrack',
      breadCrumb: [],
      showDialog: false,
      market: route.currentRoute.value.query?.Cpage || 'rakuten',
      catalog: route.currentRoute.value.query?.catalog || 'price' // price, title
    })
    const params = reactive({
      market: route.currentRoute.value.query?.Cpage || 'rakuten',
      catalog_id: 0,
      track_type: route.currentRoute.value.query?.catalog || 'price',
      sort_type: 'last_30_sales',
      order_type: 'desc'
      // page: 1,
      // page_size: 20
    })
    const defaultSort = ref({
      prop: 'last_30_sales',
      order: 'descending'
    })

    // amazon has no price track or title track
    if (state.market === 'amazon') {
      router.push({ name: 'mainlayout', query: { Cpage: 'amazon' } })
    }

    function getNameList() {
      state.tableName = [
        {
          minWidth: 75,
          prop: 'item_image',
          fixed: true,
          render(h, scope, $index) {
            return h(
              <div style="display:flex; flex-flow:row; align-items:center; justify-content:flex-start">
                <img src={scope.item_image} style="width:60px;height:60px" />
              </div>
            )
          }
        },
        {
          label: $t('$itemName'),
          minWidth: 240,
          prop: 'item_title',
          fixed: true,
          render(h, scope, $index) {
            return h(
              <div>
                <a
                  target="_blank"
                  href={scope.item_url}
                  title={
                    scope?.item_title?.length > 100 ? scope.item_title : ''
                  }
                >
                  {' '}
                  {scope?.item_title?.length > 100
                    ? scope?.item_title?.substring(0, 100) + '...'
                    : scope.item_title}
                </a>
              </div>
            )
          }
        },
        {
          label: $t('$category'),
          minWidth: 90,
          prop: 'index',
          fixed: true,
          // prettier-ignore
          render(h, scope) {
            return h(
              <div class="table-category">
                {scope.category
                  ? Object.keys(scope?.category)?.map((key, index) => (
                      <span>
                        {' '}
                        {index > 0 ? <span class="red">»</span> : ''}{' '}
                        <span
                          class="table-title"
                          onClick={() => {
                            getItemData('category', key)
                          }}
                        >
                          {scope?.category[key]}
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
          minWidth: 240,
          prop: 'shop_title',
          fixed: true,
          render(h, scope) {
            return h(
              <div>
                <a href={scope.shop_url} target="_blank">
                  {scope.shop_title}
                </a>
              </div>
            )
          }
        },
        {
          label: state.market === 'amazon' ? $t('$price3') : $t('$price2'),
          minWidth: 60,
          prop: 'price',
          sortable: 'custom',
          fixed: true
        },
        {
          label: $t('$freePostage'),
          minWidth: 45,
          prop: 'free_postage',
          fixed: true,
          render(h, scope) {
            return h(
              <div>
                {' '}
                <span
                  class={
                    scope.free_postage === '込' ? 'postage-red' : 'postage-blue'
                  }
                >
                  {scope.free_postage === '込'
                    ? $t('$isFreePostage')
                    : $t('$notFreePostage')}
                </span>
              </div>
            )
          }
        },
        {
          label: $t('$inventory'),
          minWidth: 45,
          prop: 'has_inventory',
          fixed: true,
          render(h, scope) {
            return h(
              <div>
                {' '}
                <span
                  class={
                    scope.has_inventory === true
                      ? 'postage-green'
                      : 'postage-red'
                  }
                >
                  {scope.has_inventory === true
                    ? $t('$isInventory')
                    : $t('$notInventory')}
                </span>
              </div>
            )
          }
        },
        {
          label: $t('$point'),
          minWidth: 45,
          prop: 'point',
          sortable: 'custom',
          fixed: true,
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
          sortable: 'custom',
          children: [
            {
              label: $t('$7days'),
              minWidth: 80,
              sortable: 'custom',
              children: [
                {
                  label: $t('$sales'),
                  prop: 'last_7_sales',
                  sortable: 'custom',
                  minWidth: 80,
                  fitColumn: true,
                  // prettier-ignore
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
                },
                {
                  label: $t('$quantity'),
                  prop: 'last_7_num',
                  sortable: 'custom',
                  width: 40,
                  fitColumn: true
                }
              ]
            },
            {
              label: $t('$14days'),
              minWidth: 80,
              sortable: 'custom',
              children: [
                {
                  label: $t('$sales'),
                  prop: 'last_14_sales',
                  minWidth: 80,
                  sortable: 'custom',
                  fitColumn: true,
                  // prettier-ignore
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
                },
                {
                  label: $t('$quantity'),
                  prop: 'last_14_num',
                  width: 40,
                  sortable: 'custom',
                  fitColumn: true
                }
              ]
            },
            {
              label: $t('$30days'),
              minWidth: 80,
              sortable: 'custom',
              children: [
                {
                  label: $t('$sales'),
                  prop: 'last_30_sales',
                  minWidth: 80,
                  sortable: 'custom',
                  fitColumn: true,
                  // prettier-ignore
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
                },
                {
                  label: $t('$quantity'),
                  prop: 'last_30_num',
                  width: 40,
                  sortable: 'custom',
                  fitColumn: true
                }
              ]
            }
          ],
          minWidth: 360
        }, // <Tooltip msg={(state.market === 'amazon' ? $t('$amazon') : state.market === 'yahoo' ? $t('$yahoo') : $t('$rakuten')) + $t('$salesTootip')}></Tooltip>
        {
          label: $t('$reviewNum2'),
          minWidth: 60,
          prop: 'review_num',
          sortable: 'custom'
        },
        {
          label: $t('$evaluation'),
          minWidth: 45,
          prop: 'review_rate',
          sortable: 'custom'
        },
        {
          label: $t('$addTime'),
          minWidth: 90,
          prop: 'notice_date',
          sortable: 'custom'
        },
        {
          label: $t('$track'),
          minWidth: 90,
          prop: 'index',
          render(h, scope) {
            return h('div', {}, [
              h(AddBtnVue, {
                market: state.market,
                unique_item_code: scope.unique_item_code,
                track_type: 'price',
                value: scope.status?.price_track,
                type: $t('$priceOmit')
              }),
              h(AddBtnVue, {
                market: state.market,
                unique_item_code: scope.unique_item_code,
                track_type: 'title',
                value: scope.status?.title_track,
                type: $t('$nameOmit')
              })
            ])
          }
        },
        {
          label: $t('$operate'),
          minWidth: 60,
          render(h, scope) {
            return h(
              <span
                class="shop-operate"
                onClick={() => {
                  goToPath('detail', scope.unique_item_code)
                }}
              >
                {$t('$shop_operate')}
              </span>
            )
          }
        }
      ]
    }
    getNameList()

    state.breadCrumb.push(
      state.market.replace(state.market[0], state.market[0].toUpperCase()),
      $t('$itemAnalysis'),
      $t('$allFolders')
    )
    if (state.catalog === 'price') {
      state.breadCrumb.push($t('$itemListTrackPrice'))
    } else {
      state.breadCrumb.push($t('$itemListTrackTitle'))
    }

    function getItemData(type, info) {
      if (type === 'order') {
        params.sort_type = info.prop
        params.order_type = info.order === 'descending' ? 'desc' : 'asc'
        defaultSort.value.prop = info.prop
        defaultSort.value.order = info.order
      } else if (type === 'category') {
        params.cid_path = info
      } else if (type === 'download') {
        params.dl_type = info
        NDownLoad(params, '/item/get-item-list', info)
        return
      }
      queryData(1, true)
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
      step: 2,
      apiFunc: getItemList,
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
        item.notice_date = item.notice_date
          ? dayjs(item.notice_date).format('YYYY-MM-DD')
          : ''
        item.status.price_track = item.status.price_track
          ? $t('$open')
          : $t('$close')
        item.status.title_track = item.status.title_track
          ? $t('$open')
          : $t('$close')
      })
      return data
    }

    function openSetDialog() {
      state.dialogShow = true
    }

    function changeFolder() {
      router.push({ name: 'catalogList', query: { Cpage: state.market } })
    }

    function goToPath(type, code) {
      if (type === 'detail') {
        router.push({
          name: 'itemRankTrend',
          query: { market: state.market, code }
        }) // detail button
      }
    }

    function getAllAuthPro(auth) {
      return store.getters['example/getAllAuthPro'](auth)
    }

    return {
      ...toRefs(state),
      params,
      loading,
      curPage,
      pageSize,
      tableData,
      totalNum,
      resData,
      defaultSort,
      getItemData,
      getNameList,
      openSetDialog,
      changeFolder,
      goToPath,
      getAllAuthPro,
      resize
    }
  }
}
</script>

<style scoped lang="scss">
.content {
  min-height: 500px;
  background: #ffffff;
  border: 1px solid #cccccc;
  padding: 20px;
}
.blue {
  color: #337ab7;
  text-decoration: none;
}
.blue:hover {
  text-decoration: underline;
}
.pagination-content {
  display: flex;
  flex-flow: row nowrap;
  align-items: center;
  justify-content: flex-end;
  margin-top: 5px;
}
</style>
