<template>
  <div class="item">
    <ItemBreadcrumbOld />
    <div class="b-flex">
      <div
        class="stat-tab"
        @click="
          linkTo(
            'itemListTracks',
            { catalogId: 0, type: 'price', Cpage: market },
            { catalogId: 0, type: 'price', Cpage: market }
          )
        "
        :class="[track_type === 'price' ? 'stat-tab-active' : 'link']"
      >
        <span>
          <q-icon name="fas fa-cubes"></q-icon>
          {{ $t('$itemListTrackPrice') }}
        </span>
      </div>
      <div
        class="stat-tab"
        @click="
          linkTo(
            'itemListTracks',
            { catalogId: 0, type: 'title', Cpage: market },
            { catalogId: 0, type: 'title', Cpage: market }
          )
        "
        :class="[track_type === 'title' ? 'stat-tab-active' : 'link']"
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
        >
          <template #title>
            <font-awesome-icon :icon="['fas', 'th-list']" class="b-mr-10" />
          </template>
          <template #btns>
            <span @click.stop="showDialog2 = true" class="compare-item">
              {{ $t('$wayOfCompareItems') }}
            </span>
            <div class="q-mr-xs" v-if="!getAllAuthPro('CsvDownloadForbidden')">
              <NButton
                colorType="white"
                class="btn"
                @click.stop="getItemData('download', 'xls')"
              >
                <q-icon class="fas fa-download q-mr-xs"></q-icon>
                XLS DL
              </NButton>
            </div>
            <div class="q-mr-md" v-if="!getAllAuthPro('CsvDownloadForbidden')">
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
  <ItemCompare @compare="compare" ref="compareRef"></ItemCompare>
  <ItemCompareDialog
    v-model="showDialog2"
    @callback="showDialog2 = false"
  ></ItemCompareDialog>
  <ItemNoticePanel v-if="tableData.length > 0" />
</template>

<script>
import { reactive, toRefs, ref, watch, onMounted, provide } from 'vue'
import { useRouter, useRoute } from 'vue-router'

import dayjs from 'dayjs'
import { ElMessage, ElTooltip } from 'element-plus'

import { getItemList } from 'src/api/item'
import { $t } from 'src/boot/i18n'
import store from 'src/store/index.js'
import {
  getSmallImg,
  useMixPagination,
  numFormat,
  downloadCsv,
  downloadExcel
} from 'src/util/'

import {
  ChartFrame,
  NTable,
  NButton,
  ResultFrame,
  Tooltip
} from 'src/components/'
import {
  ItemBreadcrumbOld,
  ItemSetTrackItemBtn,
  ItemNoticePanel,
  Vhtml
} from 'src/components/pages/item/'

import ItemCompareDialog from 'src/pages/shop/compare/ItemCompareDialog.vue'
import ItemCompare from 'src/pages/shop/list/compare/itemCompare.vue'
export default {
  components: {
    ResultFrame,
    ChartFrame,
    NButton,
    NTable,
    ItemCompare,
    ItemBreadcrumbOld,
    ItemCompareDialog,
    ItemNoticePanel
  },
  setup() {
    const router = useRouter()
    const route = useRoute()
    const resize = () => {
      //
    }
    const state = reactive({
      chartId: 'itemTrack',
      breadCrumb: [],
      market: route.query?.Cpage || 'rakuten',
      catalog: route.query?.catalog || 'price', // price, title
      track_type: route.query?.type || 'price',
      showDialog2: false,
      compareRef: null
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

    if (state.market === 'amazon') {
      router.push({ name: 'mainlayout', query: { Cpage: 'amazon' } })
    }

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
        state.compareRef.addItem(params)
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
        query: {
          Cpage: route.query?.Cpage || 'rakuten'
        }
      })
    }

    function getNameList() {
      state.tableName = [
        {
          width: 80,
          prop: 'item_image',
          render(h, scope) {
            const img = scope.item_image ? scope.item_image : ''
            const url = getSmallImg(state.market, img)
            return h(
              ElTooltip,
              {
                content: $t('$compareItem'),
                effect: 'light',
                offset: 1,
                'popper-class': 'tooltip'
              },
              () => [
                h('img', {
                  src: url,
                  class: 'search-image',
                  onClick: () => {
                    if (checkInclude(scope.unique_item_code)) {
                      pushItems({
                        item_image: scope.item_image,
                        unique_item_code: scope.unique_item_code
                      })
                    } else {
                      ElMessage({
                        message: $t('$compare_info3'),
                        type: 'warning'
                      })
                      if (pickupItems.value?.length > 0) {
                        localStorage.setItem(
                          state.market + 'CompareItems',
                          JSON.stringify(pickupItems.value)
                        )
                        state.compareRef.getFromLocalstorage()
                        state.compareRef.open()
                      }
                    }
                  }
                })
              ]
            )
          }
        },
        {
          label: $t('$itemName'),
          minWidth: 210,
          prop: 'item_title',
          render(h, scope) {
            const trimmed =
              scope?.item_title?.length > 70
                ? scope.item_title.substring(0, 70) + '...'
                : scope.item_title

            return h(
              ElTooltip,
              {
                content: scope.item_title + ' (' + $t('$externalLink') + ')',
                effect: 'light',
                offset: 1,
                'popper-class': 'tooltip'
              },
              () => [
                h(
                  'a',
                  {
                    href: scope.item_url,
                    target: '_blank',
                    class: 'shop-hover-underline'
                  },
                  [
                    h(Vhtml, {
                      msg: trimmed
                    })
                  ]
                )
              ]
            )
          }
        },
        {
          label: $t('$category'),
          minWidth: 130,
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
                        class: 'genre-text shop-hover-underline',
                        onClick: () => {
                          // const query = () => {
                          //   if (index === 0) {
                          //     return {
                          //       Cpage: state.market,
                          //       lv1cid: item.replace('@', '').split('#')[2],
                          //       page: 1,
                          //       catalogId: 0
                          //     }
                          //   } else if (index === 1) {
                          //     return {
                          //       Cpage: state.market,
                          //       lv2cid: item.replace('@', '').split('#')[3],
                          //       page: 1,
                          //       catalogId: 0
                          //     }
                          //   } else if (index === 2) {
                          //     return {
                          //       Cpage: state.market,
                          //       lv3cid: item.replace('@', '').split('#')[4],
                          //       page: 1,
                          //       catalogId: 0
                          //     }
                          //   } else if (index === 3) {
                          //     return {
                          //       Cpage: state.market,
                          //       lv4cid: item.replace('@', '').split('#')[5],
                          //       page: 1,
                          //       catalogId: 0
                          //     }
                          //   } else if (index === 4) {
                          //     return {
                          //       Cpage: state.market,
                          //       lv5cid: item.replace('@', '').split('#')[6],
                          //       page: 1,
                          //       catalogId: 0
                          //     }
                          //   }
                          // }
                          getItemData('category', item)
                          // linkTo('itemListTracks', {}, query())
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
            return h('div', { class: 'table-category genre' }, [h(html)])
          }
        },
        {
          label: $t('$shopName'),
          minWidth: 90,
          prop: 'shop_title',
          render(h, scope) {
            return h(
              ElTooltip,
              {
                content: $t('$externalLink'),
                effect: 'light',
                offset: 1,
                'popper-class': 'tooltip'
              },
              () => [
                h('div', {}, [
                  h(
                    'a',
                    {
                      target: '_blank',
                      href: scope.shop_url,
                      class: 'shop-hover-underline'
                    },
                    [
                      h(Vhtml, {
                        msg: scope.shop_title
                      })
                    ]
                  )
                ])
              ]
            )
          }
        },
        {
          label: state.market === 'amazon' ? $t('$price3') : $t('$price2'),
          minWidth: 50,
          prop: 'price',
          sortable: 'custom'
        },
        {
          label: $t('$freePostage'),
          minWidth: 24,
          prop: 'free_postage',
          render(h, scope) {
            return h('div', {}, [
              h(
                'span',
                {
                  class:
                    scope.free_postage === true ? 'postage-red' : 'postage-blue'
                },
                scope.free_postage === true
                  ? $t('$isFreePostage')
                  : $t('$notFreePostage')
              )
            ])
          }
        },
        {
          label: $t('$inventory'),
          minWidth: 24,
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
          minWidth: 24,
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
          children: [
            {
              label: $t('$7days'),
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
                    <span style="line-height: 20px">{$t('$7days')}</span>
                    <Tooltip msg={str}></Tooltip>
                  </span>
                )
              },
              children: [
                {
                  label: $t('$sales'),
                  prop: 'last_7_sales',
                  sortable: 'custom',
                  width: 40,
                  fitColumn: true
                },
                {
                  label: $t('$quantity'),
                  prop: 'last_7_num',
                  sortable: 'custom',
                  width: 26,
                  fitColumn: true
                }
              ]
            },
            {
              label: $t('$14days'),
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
                    <span style="line-height: 20px">{$t('$14days')}</span>
                    <Tooltip msg={str}></Tooltip>
                  </span>
                )
              },
              children: [
                {
                  label: $t('$sales'),
                  prop: 'last_14_sales',
                  width: 40,
                  sortable: 'custom',
                  fitColumn: true
                },
                {
                  label: $t('$quantity'),
                  prop: 'last_14_num',
                  width: 26,
                  sortable: 'custom',
                  fitColumn: true
                }
              ]
            },
            {
              label: $t('$30days'),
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
                    <span style="line-height: 20px">{$t('$30days')}</span>
                    <Tooltip msg={str}></Tooltip>
                  </span>
                )
              },
              children: [
                {
                  label: $t('$sales'),
                  prop: 'last_30_sales',
                  width: 40,
                  sortable: 'custom',
                  fitColumn: true
                },
                {
                  label: $t('$quantity'),
                  prop: 'last_30_num',
                  width: 26,
                  sortable: 'custom',
                  fitColumn: true
                }
              ]
            }
          ]
        },
        {
          label: $t('$reviewNum2'),
          minWidth: 44,
          prop: 'review_num',
          sortable: 'custom'
        },
        {
          label: $t('$evaluation'),
          minWidth: 36,
          prop: 'review_rate',
          sortable: 'custom'
        },
        {
          label: $t('$addTime'),
          minWidth: 48,
          prop: 'notice_date',
          sortable: 'custom'
        },
        {
          label: $t('$track'),
          width: 80,
          prop: 'index',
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
                track_type: 'title',
                value: titleValue(),
                bool: scope.status?.title_track,
                type: $t('$nameOmit')
              }),
              h(ItemSetTrackItemBtn, {
                market: state.market,
                unique_item_code: scope.unique_item_code,
                track_type: 'price',
                value: priceValue(),
                bool: scope.status?.price_track,
                type: $t('$priceOmit')
              })
            ])
          }
        },
        {
          label: $t('$operate'),
          width: 55,
          render(h, scope) {
            return h(
              ElTooltip,
              {
                content: $t('$gotoItemDetail'),
                effect: 'light',
                offset: 1,
                'popper-class': 'tooltip'
              },
              () => [
                h(
                  'span',
                  {
                    class: 'shop-operate',
                    onClick: () => {
                      linkTo(
                        'itemRankTrend',
                        {
                          Cpage: state.market,
                          unique_item_code: scope.unique_item_code
                        },
                        {
                          Cpage: state.market,
                          unique_item_code: scope.unique_item_code
                        }
                      )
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

    async function getItemData(type, info) {
      if (type === 'order') {
        params.sort_type = info.prop
        params.order_type = info.order === 'descending' ? 'desc' : 'asc'
        defaultSort.value.prop = info.prop
        defaultSort.value.order = info.order
      } else if (type === 'category') {
        params.cid_path = info
      } else if (type === 'download') {
        const downloadData = await getDownloadData()
        if (info === 'csv') {
          downloadCsv(downloadData)
        } else {
          downloadExcel(downloadData)
        }
        return
      }
      queryData(1, true)
    }

    const getDownloadData = async () => {
      params.page_size = totalNum
      const { data } = await getItemList(params)
      params.page_size = 20
      const header = [
        'item_code',
        '商品名',
        'URL',
        'ショップ名',
        'ジャンル',
        '価格',
        '広告出稿',
        '送料',
        '在庫',
        'ポイント',
        '最近7日売上指数（千円）',
        '最近7日販売数量（個数）',
        '最近14日売上指数（千円）',
        '最近14日販売数量（個数）',
        '最近30日売上指数（千円）',
        '最近30日販売数量（個数）',
        'レビュー数',
        '商品評価',
        '商品URL'
      ]
      const contentData = data.data.list.map((element) => {
        let categoryString = ''
        if (element.category) {
          let categoryIndex = 0
          Object.values(element.category).forEach(function (value) {
            categoryString += value
            categoryIndex += 1
            if (categoryIndex === Object.values(element.category).length - 1) {
              categoryString += ' » '
            }
          })
        }
        return [
          element.item_code,
          element.item_title,
          element.item_url,
          element.shop_title,
          categoryString,
          element.price,
          element.has_ads ? '有' : '無',
          element.free_postage ? '込' : '別',
          element.has_inventory ? '有' : '無',
          `${element.point}倍`,
          Math.round(element.last_7_sales / 1000),
          element.last_7_num,
          Math.round(element.last_14_sales / 1000),
          element.last_14_num,
          Math.round(element.last_30_sales / 1000),
          element.last_30_num,
          element.review_num,
          element.review_rate,
          element.item_image
        ]
      })
      return [header, ...contentData]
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
          state.market + 'CompareItems',
          JSON.stringify(pickupItems.value)
        )
      }
    )
    onMounted(() => {
      const status = JSON.parse(
        localStorage.getItem(state.market + 'CompareItems') || '[]'
      )
      if (status.length) {
        pickupItems.value = status
      }
    })
    return {
      ...toRefs(state),
      loading,
      curPage,
      pageSize,
      tableData,
      totalNum,
      resData,
      defaultSort,
      compare,
      clearItems,
      getItemData,
      getNameList,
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
  border: 1px solid transparent;
  margin-bottom: 40px;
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

:deep(.el-table .cell a) {
  color: #3a6fab;
}

:deep(.el-table .cell .genre-text) {
  color: #3a6fab;
}

:deep(.el-table .cell .genre) {
  line-height: 1.4286;
}

:deep(.el-table th .cell) {
  line-height: 110% !important;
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
