<template>
  <div class="item">
    <ItemBreadcrumbOld />
    <div class="b-flex">
      <div
        class="tab2"
        :class="track_type === 'price' ? 'active2' : 'link'"
        @click="linkTo('itemListTracks', {}, { catalogId: 0, type: 'price' })"
      >
        <span>
          <q-icon name="fas fa-cubes"></q-icon>
          {{ $t('$itemListTrackPrice') }}
        </span>
      </div>
      <div
        class="tab2"
        :class="track_type === 'title' ? 'active2' : 'link'"
        @click="linkTo('itemListTracks', {}, { catalogId: 0, type: 'title' })"
      >
        <span>
          <q-icon name="fas fa-chart-line"></q-icon>
          {{ $t('$itemListTrackTitle') }}
        </span>
      </div>
    </div>
    <div class="main-box">
      <ResultFrame>
        <ChartFrame
          :chartId="chartId"
          @resize="resize"
          class="n-margin-bottom0"
          :collapse="true"
        >
          <template #title>
            <q-icon
              name="fa fa-fw aj_panel-header-icon-primary fa-th-list"
            ></q-icon>
          </template>
          <template #btns>
            <span @click.stop="openDescDialog()" class="compare-item">
              {{ $t('$wayOfCompareItems') }}
            </span>
            <div class="q-mr-xs" v-if="getAllAuthPro('CsvDownload')">
              <NButton
                colorType="white"
                class="btn"
                @click.stop="getItemData('download', 'xls')"
              >
                <q-icon class="fas fa-download q-mr-xs"></q-icon>
                XLS DL
              </NButton>
            </div>
            <div class="q-mr-md" v-if="getAllAuthPro('CsvDownload')">
              <NButton
                colorType="white"
                class="btn"
                @click.stop="getItemData('download', 'csv')"
              >
                <q-icon class="fas fa-download q-mr-xs"></q-icon>
                CSV DL
              </NButton>
            </div>
          </template>
          <template #content>
            <div class="table-content" v-loading="loading">
              <NTable
                border
                stripe
                :tableName="tableName"
                :defaultSort="defaultSort"
                :tableData="tableData"
                @changeSort="getItemData('order', $event)"
              ></NTable>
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
          </template>
        </ChartFrame>
      </ResultFrame>
    </div>
  </div>
  <ItemCompare @compare="compare" @clearItems="clearItems"></ItemCompare>
  <ItemComparisonMethodDescriptionDialog />
  <ItemNoticePanel v-if="tableData.length > 0" />
</template>

<script>
import { reactive, toRefs, ref, watch, onMounted, provide } from 'vue'
import { useRouter, useRoute } from 'vue-router'

import dayjs from 'dayjs'
import { ElMessage, ElTooltip } from 'element-plus'

import { getItemList, ITEM_URL } from 'src/api/item'
import { $t } from 'src/boot/i18n'
import store from 'src/store/index.js'
import { NDownLoad, getSmallImg, useMixPagination, numFormat } from 'src/util/'

import {
  ChartFrame,
  NTable,
  NButton,
  ResultFrame,
  Tooltip
} from 'src/components/'
import {
  ItemBreadcrumbOld,
  ItemCompare,
  ItemComparisonMethodDescriptionDialog,
  ItemSetTrackItemBtn,
  ItemNoticePanel
} from 'src/components/pages/item/'

export default {
  components: {
    ResultFrame,
    ChartFrame,
    NButton,
    NTable,
    ItemCompare,
    ItemBreadcrumbOld,
    ItemComparisonMethodDescriptionDialog,
    ItemNoticePanel
  },
  setup() {
    const router = useRouter()
    const route = useRoute()
    const resize = () => {
      //
    }
    const showDialog2Ref = ref(false)
    provide('showDialog2', showDialog2Ref)
    const openDescDialog = () => {
      showDialog2Ref.value = true
    }
    const state = reactive({
      chartId: 'itemTrack',
      breadCrumb: [],
      market: route.query?.Cpage || 'rakuten',
      catalog: route.query?.catalog || 'price', // price, title
      track_type: route.query?.type || 'price',
      showDialog2: showDialog2Ref.value
    })
    const params = reactive({
      market: route.query?.Cpage || 'rakuten',
      catalog_id: 0,
      track_type: route.query?.type || 'price',
      sort_type: 'last_30_sales',
      order_type: 'desc'
    })
    const defaultSort = ref({
      prop: 'last_30_sales',
      order: 'descending'
    })

    // amazon has no price track or title track
    if (state.market === 'amazon') {
      router.push({ name: 'mainlayout', query: { Cpage: 'amazon' } })
    }

    // item compare
    const pickupItems = ref([])
    provide('compareItems', pickupItems)
    const checkInclude = (code) => {
      const arr = pickupItems.value || []
      return (
        arr.filter((item) => item.unique_item_code.includes(code)).length === 0
      )
    }
    const pushItems = (params) => {
      if (pickupItems.value?.length < 20) {
        pickupItems.value.push(params)
      }
    }
    const clearItems = () => {
      pickupItems.value = []
    }
    const compare = () => {
      const uic = pickupItems.value.map((el) => el.unique_item_code)
      router.push({
        name: 'itemCompareItem',
        state: { uniqueItemCodes: uic },
        query: {}
      })
    }

    function getNameList() {
      state.tableName = [
        {
          width: 80,
          prop: 'item_image',
          fixed: true,
          render(h, scope) {
            const img = scope.item_image ? scope.item_image : ''
            const url = getSmallImg(state.market, img)
            return h('img', {
              src: url,
              class: 'search-image',
              onClick: () => {
                if (checkInclude(scope.unique_item_code)) {
                  pushItems({
                    item_image: scope.item_image,
                    unique_item_code: scope.unique_item_code
                  })
                } else {
                  ElMessage({ message: $t('$compare_info3'), type: 'warning' })
                }
              }
            })
          }
        },
        {
          label: $t('$itemName'),
          minWidth: 375,
          prop: 'item_title',
          render(h, scope) {
            return h(
              ElTooltip,
              {
                content: $t('$externalLink'),
                effect: 'light',
                offset: 1
              },
              () => [
                h(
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
              ]
            )
          }
        },
        {
          label: $t('$category'),
          minWidth: 210,
          prop: 'index',
          render(h, scope) {
            const html = () => {
              if (scope.category) {
                return Object.keys(scope?.category)?.map((item, index) =>
                  h('span', { key: index }, [
                    index > 0 ? h('span', { class: 'red' }, ' » ') : '',
                    h(
                      'span',
                      {
                        class: 'table-title',
                        onClick: () => {
                          const query = () => {
                            if (index === 0) {
                              return {
                                Cpage: state.market,
                                lv1cid: item.replace('@', '').split('#')[2],
                                page: 1,
                                catalogId: 0
                              }
                            } else if (index === 1) {
                              return {
                                Cpage: state.market,
                                lv2cid: item.replace('@', '').split('#')[3],
                                page: 1,
                                catalogId: 0
                              }
                            } else if (index === 2) {
                              return {
                                Cpage: state.market,
                                lv3cid: item.replace('@', '').split('#')[4],
                                page: 1,
                                catalogId: 0
                              }
                            } else if (index === 3) {
                              return {
                                Cpage: state.market,
                                lv4cid: item.replace('@', '').split('#')[5],
                                page: 1,
                                catalogId: 0
                              }
                            } else if (index === 4) {
                              return {
                                Cpage: state.market,
                                lv5cid: item.replace('@', '').split('#')[6],
                                page: 1,
                                catalogId: 0
                              }
                            }
                          }
                          linkTo('itemListItem', {}, query())
                        }
                      },
                      scope?.category[item]
                    )
                  ])
                )
              } else {
                return ''
              }
            }
            return h('div', { class: 'table-category' }, [h(html)])
          }
        },
        {
          label: $t('$shopName'),
          minWidth: 100,
          prop: 'shop_title',
          render(h, scope) {
            return h(
              ElTooltip,
              {
                content: $t('$externalLink'),
                effect: 'light',
                offset: 1
              },
              () => [
                h(
                  <div>
                    <a href={scope.shop_url} target="_blank">
                      {scope.shop_title}
                    </a>
                  </div>
                )
              ]
            )
          }
        },
        {
          label: state.market === 'amazon' ? $t('$price3') : $t('$price2'),
          minWidth: 70,
          prop: 'price',
          sortable: 'custom'
        },
        {
          label: $t('$freePostage'),
          minWidth: 30,
          prop: 'free_postage',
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
          minWidth: 30,
          prop: 'has_inventory',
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
          minWidth: 30,
          prop: 'point',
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
          minWidth: 400,
          children: [
            {
              label: $t('$7days'),
              minWidth: 80,
              children: [
                {
                  label: $t('$sales'),
                  prop: 'last_7_sales',
                  sortable: 'custom',
                  width: 105,
                  fitColumn: true,
                  headerRender(h, scope) {
                    let str = ''
                    if (state.market === 'rakuten') {
                      str = $t('$salesDescription', {
                        market: '楽天',
                        date: '7'
                      })
                    } else if (state.market === 'yahoo') {
                      str = $t('$salesDescription', {
                        market: 'Yahoo',
                        date: '7'
                      })
                    } else {
                      str = $t('$salesDescription', {
                        market: 'Amazon',
                        date: '7'
                      })
                    }
                    return (
                      <span>
                        <span>{$t('$sales')}</span>
                        <Tooltip msg={str}></Tooltip>
                      </span>
                    )
                  }
                },
                {
                  label: $t('$quantity'),
                  prop: 'last_7_num',
                  sortable: 'custom',
                  width: 65,
                  fitColumn: true
                }
              ]
            },
            {
              label: $t('$14days'),
              minWidth: 80,
              children: [
                {
                  label: $t('$sales'),
                  prop: 'last_14_sales',
                  width: 105,
                  sortable: 'custom',
                  fitColumn: true,
                  headerRender(h, scope) {
                    let str = ''
                    if (state.market === 'rakuten') {
                      str = $t('$salesDescription', {
                        market: '楽天',
                        date: '14'
                      })
                    } else if (state.market === 'yahoo') {
                      str = $t('$salesDescription', {
                        market: 'Yahoo',
                        date: '14'
                      })
                    } else {
                      str = $t('$salesDescription', {
                        market: 'Amazon',
                        date: '14'
                      })
                    }
                    return (
                      <span>
                        <span>{$t('$sales')}</span>
                        <Tooltip msg={str}></Tooltip>
                      </span>
                    )
                  }
                },
                {
                  label: $t('$quantity'),
                  prop: 'last_14_num',
                  width: 65,
                  sortable: 'custom',
                  fitColumn: true
                }
              ]
            },
            {
              label: $t('$30days'),
              minWidth: 80,
              children: [
                {
                  label: $t('$sales'),
                  prop: 'last_30_sales',
                  width: 105,
                  sortable: 'custom',
                  fitColumn: true,
                  headerRender(h, scope) {
                    let str = ''
                    if (state.market === 'rakuten') {
                      str = $t('$salesDescription', {
                        market: '楽天',
                        date: '30'
                      })
                    } else if (state.market === 'yahoo') {
                      str = $t('$salesDescription', {
                        market: 'Yahoo',
                        date: '30'
                      })
                    } else {
                      str = $t('$salesDescription', {
                        market: 'Amazon',
                        date: '30'
                      })
                    }
                    return (
                      <span>
                        <span>{$t('$sales')}</span>
                        <Tooltip msg={str}></Tooltip>
                      </span>
                    )
                  }
                },
                {
                  label: $t('$quantity'),
                  prop: 'last_30_num',
                  width: 65,
                  sortable: 'custom',
                  fitColumn: true
                }
              ]
            }
          ]
        },
        {
          label: $t('$reviewNum2'),
          width: 60,
          prop: 'review_num',
          sortable: 'custom'
        },
        {
          label: $t('$evaluation'),
          width: 45,
          prop: 'review_rate',
          sortable: 'custom'
        },
        {
          label: $t('$addTime'),
          width: 90,
          prop: 'notice_date',
          sortable: 'custom'
        },
        {
          label: $t('$track'),
          width: 90,
          prop: 'index',
          fixed: 'right',
          render(h, scope) {
            const priceValue = () => {
              return scope.status?.price_track ? $t('$open') : $t('$close')
            }
            const titleValue = () => {
              return scope.status?.price_title ? $t('$open') : $t('$close')
            }
            return h('div', {}, [
              h(ItemSetTrackItemBtn, {
                market: state.market,
                unique_item_code: scope.unique_item_code,
                track_type: 'price',
                value: priceValue(),
                bool: scope.status?.price_track,
                type: $t('$priceOmit')
              }),
              h(ItemSetTrackItemBtn, {
                market: state.market,
                unique_item_code: scope.unique_item_code,
                track_type: 'title',
                value: titleValue(),
                bool: scope.status?.title_track,
                type: $t('$nameOmit')
              })
            ])
          }
        },
        {
          label: $t('$operate'),
          width: 60,
          fixed: 'right',
          render(h, scope) {
            return h(
              ElTooltip,
              {
                content: $t('$gotoItemDetail'),
                effect: 'light',
                offset: 1
              },
              () => [
                h(
                  'span',
                  {
                    class: 'shop-operate',
                    onClick: () => {
                      goToPath('detail', scope.unique_item_code)
                    }
                  },
                  $t('$shop_operate')
                )
              ]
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
        NDownLoad(params, ITEM_URL.GETITEMLIST, info)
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
          query: { Cpage: state.market, unique_item_code: code }
        })
      }
    }
    const linkTo = (name, state, query) => {
      router.push({ name, state, query })
    }

    function getAllAuthPro(auth) {
      return store.getters['example/getAllAuthPro'](auth)
    }

    watch(
      () => pickupItems.value.length,
      (newVal) => {
        localStorage.setItem(
          'item-compareItems',
          JSON.stringify(pickupItems.value)
        )
      }
    )
    onMounted(() => {
      const status = JSON.parse(
        localStorage.getItem('item-compareItems') || '[]'
      )
      if (status.length) {
        pickupItems.value = status
      }
    })
    return {
      openDescDialog,
      ...toRefs(state),
      params,
      loading,
      curPage,
      pageSize,
      tableData,
      totalNum,
      resData,
      defaultSort,
      compare,
      pickupItems,
      clearItems,
      getItemData,
      getNameList,
      openSetDialog,
      changeFolder,
      goToPath,
      linkTo,
      getAllAuthPro,
      resize,
      ElTooltip
    }
  }
}
</script>

<style scoped lang="scss">
:deep(.title) {
  align-items: center;
  display: flex;
  flex-flow: row nowrap;
}

.compare-item {
  height: auto;
}

.main-box {
  background: #fff;
  margin-bottom: 40px;
  padding: 0 20px 20px;
  border: 1px solid transparent;
}

.blue {
  color: #337ab7;
  text-decoration: none;
}

.blue:hover {
  text-decoration: underline;
}

.pagination-content {
  align-items: center;
  display: flex;
  flex-flow: row nowrap;
  justify-content: flex-end;
  margin-top: 5px;
}

:deep(.search-image) {
  height: auto;
  max-height: 60px !important;
  max-width: 60px;
  vertical-align: middle;
  width: auto;
}

:deep(.el-pagination) {
  margin-top: 0;
  padding-bottom: 8px;
  padding-top: 8px;
}

:deep(.el-table th.el-table__cell) {
  padding: 4px 0;
}

:deep(.el-table th .cell) {
  line-height: 110% !important;
}

:deep(.el-table td.el-table__cell) {
  padding: 2px 0;
}

.tab2 {
  &.active2 {
    background: #fff;
  }

  &.link {
    background: transparent;

    &:hover {
      background: #fff;
    }
  }
}

:deep(.el-table .cell) {
  line-height: 1.4286;
}

:deep(.postage-blue) {
  display: inline-block;
  padding: 0 2px;
}

:deep(.postage-green) {
  display: inline-block;
  padding: 0 2px;
}

:deep(.postage-red) {
  display: inline-block;
  padding: 0 2px;
}
</style>
