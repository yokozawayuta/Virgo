<template>
  <ResultFrame>
    <ChartFrame
      :chartId="chartId"
      @resize="resize"
      @download="emitDownload"
      :collapse="false"
    >
      <template #title>
        <q-icon name="fas fa-list" class="q-mr-xs"></q-icon>
        <span v-if="catalogId == 0">
          {{ $t('$amountItem') }}
          <el-tooltip
            class="box-item"
            :content="$t('$nowDisplayAndMax')"
            placement="bottom"
            effect="light"
            :offset="1"
          >
            ({{ totalNum }}/{{ itemLimit }})
          </el-tooltip>
        </span>
      </template>
      <template #btns>
        <span @click.stop="showDialog2 = true" class="compare-item">
          {{ $t('$wayOfCompareItems') }}
        </span>
        <div class="q-mr-xs" v-if="!getAllAuthPro('CsvDownloadForbidden')">
          <NButton
            colorType="white"
            class="btn"
            @click.stop="fetchItemData('download', 'xls')"
          >
            <q-icon class="fas fa-download q-mr-xs"></q-icon>
            XLS DL
          </NButton>
        </div>
        <div class="q-mr-xs" v-if="!getAllAuthPro('CsvDownloadForbidden')">
          <NButton
            colorType="white"
            class="btn"
            @click.stop="fetchItemData('download', 'csv')"
          >
            <q-icon class="fas fa-download q-mr-xs"></q-icon>
            CSV DL
          </NButton>
        </div>
        <div class="q-mr-md">
          <NButton colorType="white" @click.stop="openDialog()">
            {{ $t('$delete3') }}
          </NButton>
        </div>
      </template>
      <template #content>
        <div class="table-content" v-loading="loading">
          <NTable
            border
            stripe
            scrollbar-always-on
            :tableName="tableName"
            :tableData="tableData"
            :multipleSelect="true"
            :defaultSort="defaultSort"
            @changeSort="fetchItemData('order', $event)"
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
    <div class="q-mt-md b-flex b-justify-end">
      <el-form class="form" label-position="right" label-width="120px">
        <el-form-item :label="$t('$destinationFolder')">
          <NSelect
            v-model="catalog"
            :dataList="catalogList"
            class="select-Width1"
          ></NSelect>
          <NButton colorType="white" @click="itemMoveToFolder">
            {{ $t('$change') }}
          </NButton>
        </el-form-item>
      </el-form>
    </div>
  </ResultFrame>
  <ItemDeleteItemDialog
    :checkedName="checkedName"
    :unique_item_codes="unique_item_codes"
    @delItem="delItem"
  />
  <ItemCompareDialog
    v-model="showDialog2"
    @callback="showDialog2 = false"
  ></ItemCompareDialog>
  <ItemConfirmDialog @moveItem="setMoveItem" />
  <ItemNoticePanel v-if="tableData.length > 0" />
  <ItemCompare @compare="compare" ref="compareRef"></ItemCompare>
</template>
<script>
import {
  defineComponent,
  reactive,
  toRefs,
  inject,
  ref,
  watch,
  toRaw,
  nextTick,
  computed
} from 'vue'
import { useRouter, useRoute } from 'vue-router'

import dayjs from 'dayjs'
import { ElMessage, ElTooltip } from 'element-plus'
import { cloneDeep } from 'lodash'

import {
  getItemList,
  getCatalogs,
  getCatalogList,
  deleteItems,
  moveItem,
  RESPONSE_CODE_SUCCESS
} from 'src/api/item.js'
import { $t } from 'src/boot/i18n'
import store from 'src/store/index.js'
import {
  getSmallImg,
  useMixPagination,
  downloadCsv,
  downloadExcel,
  numFormat
} from 'src/util/'

import {
  ChartFrame,
  NButton,
  NTable,
  ResultFrame,
  Tooltip
} from 'src/components/'
import NSelect from 'src/components/form/NSelect'
import { ItemNoticePanel, Vhtml } from 'src/components/pages/item/'
import ItemConfirmDialog from 'src/components/pages/item/itemList/partials/ItemConfirmDialog.vue'
import ItemDeleteItemDialog from 'src/components/pages/item/itemList/partials/ItemDeleteItemDialog.vue'

import ItemCompareDialog from 'src/pages/shop/compare/ItemCompareDialog.vue'
import ItemCompare from 'src/pages/shop/list/compare/itemCompare.vue'
export default defineComponent({
  name: 'ItemList',
  components: {
    ResultFrame,
    ChartFrame,
    NTable,
    NSelect,
    NButton,
    ItemDeleteItemDialog,
    ItemCompareDialog,
    ItemConfirmDialog,
    ItemNoticePanel,
    ItemCompare
  },
  props: {
    filterKeywordRef: {
      default: ''
    }
  },
  injects: [
    'showDialog',
    'showDialog2',
    'showDialog3',
    'refresh',
    'compareItems'
  ],
  setup(prop, { emit }) {
    const router = useRouter()
    const route = useRoute()
    const emitDownload = (type) => {
      emit('download', type)
    }
    const resize = () => {
      //
    }
    const defaultSort = ref({
      prop: 'last_30_sales',
      order: 'descending'
    })
    const pickupItems = ref(inject('compareItems'))
    const state = reactive({
      chartId: 'itemList',
      catalog: '',
      catalogList: [],
      catalogId: route.query?.catalogId ? route.query.catalogId : 0,
      catalogTitle: history.state.catalogTitle,
      market: route.query?.Cpage || 'rakuten',
      checkedName: [],
      unique_item_codes: [],
      showDialog: inject('showDialog'),
      showDialog2: inject('showDialog2'),
      showMoveDialog: inject('showDialog3'),
      refresh: inject('refresh'),
      ngList: inject('ngList'),
      myCurPage: null,
      compareRef: null,
      tableName: [
        // asin
        {
          label: $t('$asin'),
          width: 120,
          prop: 'asin',
          render(h, scope) {
            return h('div', {}, [
              h(
                'span',
                {
                  class: 'asin'
                },
                scope.asin
              )
            ])
          }
        },
        // image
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
                    }
                  }
                })
              ]
            )
          }
        },
        // itemTitle
        {
          label: $t('$itemName'),
          minWidth: 180,
          prop: 'item_title',
          render(h, scope) {
            const trimmed =
              scope?.item_title?.length > 70
                ? scope?.item_title?.substring(0, 70) + '...'
                : scope.item_title
            return h(
              ElTooltip,
              {
                content:
                  unescapeHtml(scope.item_title) +
                  ' (' +
                  $t('$externalLink') +
                  ')',
                effect: 'light',
                offset: 1,
                'popper-class': 'tooltip'
              },
              () => [
                h(
                  'a',
                  {
                    href: scope.item_url,
                    target: '_blank'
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
        // genre
        {
          label: $t('$category'),
          minWidth: 115,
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
                        class: 'genre-text',
                        onClick: () => {
                          const query = () => {
                            if (index === 0) {
                              return {
                                Cpage: state.market,
                                lv1cid: item.replace('@', '').split('#')[2],
                                page: 1,
                                catalogId: state.catalogId
                              }
                            } else if (index === 1) {
                              return {
                                Cpage: state.market,
                                lv2cid: item.replace('@', '').split('#')[3],
                                page: 1,
                                catalogId: state.catalogId
                              }
                            } else if (index === 2) {
                              return {
                                Cpage: state.market,
                                lv3cid: item.replace('@', '').split('#')[4],
                                page: 1,
                                catalogId: state.catalogId
                              }
                            } else if (index === 3) {
                              return {
                                Cpage: state.market,
                                lv4cid: item.replace('@', '').split('#')[5],
                                page: 1,
                                catalogId: state.catalogId
                              }
                            } else if (index === 4) {
                              return {
                                Cpage: state.market,
                                lv5cid: item.replace('@', '').split('#')[6],
                                page: 1,
                                catalogId: state.catalogId
                              }
                            } else if (index === 5) {
                              return {
                                Cpage: state.market,
                                lv6cid: item.replace('@', '').split('#')[7],
                                page: 1,
                                catalogId: state.catalogId
                              }
                            } else if (index === 6) {
                              return {
                                Cpage: state.market,
                                lv7cid: item.replace('@', '').split('#')[8],
                                page: 1,
                                catalogId: state.catalogId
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
              }
            }
            return h(
              ElTooltip,
              {
                content: $t('$filterByGenre'),
                effect: 'light',
                offset: 1,
                'popper-class': 'tooltip'
              },
              () => [h('div', { class: 'table-category genre' }, [h(html)])]
            )
          }
        },
        // price
        {
          label:
            route.query?.Cpage === 'amazon' ? $t('$price3') : $t('$price2'),
          minWidth: 50,
          prop: 'avg_price',
          sortable: 'custom',
          render(_, scope) {
            const price =
              scope.avg_price <= 0 ? '-' : numFormat(scope.avg_price)
            return price
          }
        },
        // sales
        {
          label: $t('$lastSaleAll'),
          prop: 'last_total',
          children: [
            // 1week
            {
              label: $t('$7days'),
              headerRender(h, _) {
                const messageFor7days = () => {
                  switch (state.market) {
                    case 'rakuten':
                      return $t('$salesDescription', {
                        market: '楽天',
                        date: '7'
                      })
                    case 'yahoo':
                      return $t('$salesDescription', {
                        market: 'Yahoo',
                        date: '7'
                      })
                    default:
                      return $t('$salesDescription', {
                        market: 'Amazon',
                        date: '7'
                      })
                  }
                }
                return (
                  'span',
                  {},
                  [
                    h('span', { style: 'line-height:20px;' }, $t('$7days')),
                    h(Tooltip, {
                      msg: messageFor7days()
                    })
                  ]
                )
              },
              children: [
                {
                  label: $t('$sales'),
                  width: 40,
                  prop: 'last_7_sales',
                  sortable: 'custom',
                  fitColumn: true,
                  render(_, scope) {
                    return numFormat((scope.last_7_sales * 1) / 1000)
                  }
                },
                {
                  label: $t('$quantity'),
                  width: 26,
                  prop: 'last_7_num',
                  sortable: 'custom',
                  fitColumn: true,
                  render(_, scope) {
                    return numFormat(scope.last_7_num)
                  }
                }
              ]
            },
            // 2week
            {
              label: $t('$14days'),
              headerRender(h, _) {
                const messageFor14days = () => {
                  switch (state.market) {
                    case 'rakuten':
                      return $t('$salesDescription', {
                        market: '楽天',
                        date: '14'
                      })
                    case 'yahoo':
                      return $t('$salesDescription', {
                        market: 'Yahoo',
                        date: '14'
                      })
                    default:
                      return $t('$salesDescription', {
                        market: 'Amazon',
                        date: '14'
                      })
                  }
                }
                return (
                  'span',
                  {},
                  [
                    h('span', { style: 'line-height:20px;' }, $t('$14days')),
                    h(Tooltip, {
                      msg: messageFor14days()
                    })
                  ]
                )
              },
              children: [
                {
                  label: $t('$sales'),
                  width: 40,
                  prop: 'last_14_sales',
                  sortable: 'custom',
                  fitColumn: true,
                  render(_, scope) {
                    return numFormat((scope.last_14_sales * 1) / 1000)
                  }
                },
                {
                  label: $t('$quantity'),
                  width: 26,
                  prop: 'last_14_num',
                  sortable: 'custom',
                  fitColumn: true,
                  render(_, scope) {
                    return numFormat(scope.last_14_num)
                  }
                }
              ]
            },
            // 1month
            {
              label: $t('$30days'),
              headerRender(h, _) {
                const messageFor30days = () => {
                  switch (state.market) {
                    case 'rakuten':
                      return $t('$salesDescription', {
                        market: '楽天',
                        date: '30'
                      })
                    case 'yahoo':
                      return $t('$salesDescription', {
                        market: 'Yahoo',
                        date: '30'
                      })
                    default:
                      return $t('$salesDescription', {
                        market: 'Amazon',
                        date: '30'
                      })
                  }
                }
                return h('span', {}, [
                  h('span', { style: 'line-height:20px;' }, $t('$30days')),
                  h(Tooltip, {
                    msg: messageFor30days()
                  })
                ])
              },
              children: [
                {
                  label: $t('$sales'),
                  width: 40,
                  prop: 'last_30_sales',
                  sortable: 'custom',
                  fitColumn: true,
                  render(_, scope) {
                    return numFormat((scope.last_30_sales * 1) / 1000)
                  }
                },
                {
                  label: $t('$quantity'),
                  width: 26,
                  prop: 'last_30_num',
                  sortable: 'custom',
                  fitColumn: true,
                  render(_, scope) {
                    return numFormat(scope.last_30_num)
                  }
                }
              ]
            }
          ]
        },
        // review
        {
          label: $t('$reviewNum2'),
          minWidth: 40,

          prop: 'review_num',
          sortable: 'custom'
        },
        // rating
        {
          label: $t('$evaluation'),
          minWidth: 40,
          prop: 'review_rate',
          sortable: 'custom'
        },
        // seller
        {
          label: $t('$visitors'),
          minWidth: 30,
          prop: 'shop_count',
          sortable: 'custom'
        },
        // FBA seller
        {
          label: $t('$fba') + $t('$visitors'),
          minWidth: 40,
          prop: 'shop_fba_count',
          sortable: 'custom',
          render(_, scope) {
            const count =
              scope.shop_fba_count === 0 ? '-' : scope.shop_fba_count
            return count
          }
        },
        // updated_at
        {
          label: $t('$updateTime'),
          minWidth: 50,
          prop: 'updated_at',
          sortable: 'custom',
          render(h, scope) {
            return h(
              'span',
              { style: 'word-break: break-all' },
              scope?.updated_at
                ? dayjs(scope.updated_at).format('YYYY-MM-DD')
                : '-'
            )
          }
        },
        // date
        {
          label: $t('$addTime'),
          minWidth: 50,
          prop: 'notice_date',
          sortable: 'custom',
          render(h, scope) {
            return h(
              'span',
              { style: 'word-break: break-all' },
              dayjs(scope.notice_date).format('YYYY-MM-DD')
            )
          }
        },
        // operation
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
                transition: '',
                'popper-class': 'tooltip'
              },
              () => [
                h(
                  'span',
                  {
                    class: 'shop-operate',
                    onClick: () => {
                      const myState = {
                        catalogId,
                        catalogTitle: state.catalogTitle,
                        item_title: scope.item_title,
                        unique_item_code: scope.unique_item_code,
                        itemTitle: scope.item_title
                      }

                      const query = {
                        Cpage: state.market,
                        catalogId,
                        unique_item_code: scope.unique_item_code
                      }
                      linkTo('itemPriceTrend', myState, query)
                    }
                  },
                  $t('$shop_operate')
                )
              ]
            )
          }
        },
        // checkbox
        {
          headerRender(h) {
            const vnode = h('div', [
              h(
                'span',
                { style: 'display: inline-block; margin-bottom: 4px;' },
                $t('$choose')
              ),
              h('input', {
                type: 'checkbox',
                onChange(event) {
                  selectAllCheckBox(event.srcElement.checked)
                },
                class: 'all-check',
                style: 'margin-right: 0px; transform: scale(1.4);'
              })
            ])
            return vnode
          },
          label: $t('$choose'),
          width: 30,
          render(h, scope) {
            const vnode = h('input', {
              type: 'checkbox',
              onChange(event) {
                selectEachCheckBox(
                  scope.item_title,
                  scope.unique_item_code,
                  event.srcElement.checked
                )
              },
              value: scope.item_code,
              class: 'each-check',
              style: 'transform: scale(1.4);'
            })
            return vnode
          }
        }
      ]
    })
    // end of state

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

    // init: item Limit
    const itemLimit = ref(store.state.item.limit)
    if (itemLimit.value === 0) {
      getCatalogList({
        market: state.market,
        catalog_id: 0,
        initPageSize: 20,
        initPage: 1
      })
        .then((res) => {
          if (res.data.code === RESPONSE_CODE_SUCCESS) {
            store.commit(
              'item/setNoticeItemLimit',
              res.data.data.notice_item_limit
            )
            itemLimit.value = store.state.item.limit
          }
        })
        .catch((res) => {
          errorHandler(res)
        })
    }
    const errorHandler = (res) => {
      if (!res) {
        ElMessage.error($t('$catchError'))
      }
    }
    // init: create Destination Folder List
    if (state.catalogList.length === 0) {
      getCatalogs({ market: state.market })
        .then((res) => {
          if (res.data.code === RESPONSE_CODE_SUCCESS) {
            const resData = res.data.data
            state.catalogList = []
            for (const item of resData.list) {
              state.catalogList.push({
                value: item.catalog_id,
                label: item.catalog_title
              })
            }
            state.catalogList.reverse()
            state.catalog = state.catalogList[0].value
          }
        })
        .catch((res) => {
          errorHandler(res)
        })
    }

    const itemMoveToFolder = () => {
      if (state.checkedName.length > 0) {
        state.showMoveDialog = true
      } else {
        ElMessage.error($t('$itemCheckboxIsEmpty'))
      }
    }

    const setMoveItem = () => {
      state.showMoveDialog = false
      const params = {
        market: state.market,
        unique_item_codes: cloneDeep(state.unique_item_codes),
        from_catalog_id: route.query?.catalogId
          ? String(route.query?.catalogId)
          : '0',
        to_catalog_id: String(state.catalog)
      }
      moveItem(params)
        .then((res) => {
          if (res.data.code === RESPONSE_CODE_SUCCESS) {
            ElMessage.success($t('$moved'))
          }
          queryData(curPage.value, true)
        })
        .catch((res) => {
          errorHandler(res)
        })
      clearAllCheckbox()
    }

    const selectAllCheckBox = (checked) => {
      if (checked) {
        checkAllCheckbox()
      } else {
        clearAllCheckbox()
      }
    }
    const selectEachCheckBox = (name, uniqueItemCode, checked) => {
      if (checked) {
        checkCheckbox(name, uniqueItemCode)
      } else {
        clearCheckbox(name, uniqueItemCode)
      }
    }
    const checkAllCheckbox = () => {
      state.checkedName = []
      state.unique_item_codes = []
      for (const element of tableData.value) {
        state.checkedName.push(element?.item_title)
        state.unique_item_codes.push(element?.unique_item_code)
      }
      const el = document.getElementsByClassName('each-check')
      for (const element of el) {
        element.checked = true
      }
    }
    const clearAllCheckbox = () => {
      state.checkedName = []
      state.unique_item_codes = []
      const el = document.getElementsByClassName('each-check')
      for (const element of el) {
        element.checked = false
      }
      const el2 = document.getElementsByClassName('all-check')
      for (const element2 of el2) {
        element2.checked = false
      }
    }
    const checkCheckbox = (name, uniqueItemCode) => {
      state.checkedName.push(name)
      state.unique_item_codes.push(uniqueItemCode)
    }
    const clearCheckbox = (name, uniqueItemCode) => {
      const index2 = state.checkedName.indexOf(name)
      state.checkedName.splice(index2, 1)
      const index3 = state.unique_item_codes.indexOf(uniqueItemCode)
      state.unique_item_codes.splice(index3, 1)
    }
    const TrialTask = computed(() =>
      store.getters['example/getAllAuthPro']('TrialTask')
    )
    const ServicePackSuperAdmin = computed(() =>
      store.getters['example/getAllAuthPro']('ServicePackSuperAdmin')
    )
    const ServicePackAdmin = computed(() =>
      store.getters['example/getAllAuthPro']('ServicePackAdmin')
    )
    const openDialog = () => {
      if (state.unique_item_codes.length > 0) {
        const today = dayjs()
        const thirtyDaysAgo = today.subtract(30, 'day')
        const raw = toRaw(tableData)
        let count = 0
        state.unique_item_codes.forEach((item, index) => {
          raw.value.forEach((item2, index2) => {
            if (item2?.unique_item_code === item) {
              const noticeDate = new Date(item2.notice_date)
              if (thirtyDaysAgo < noticeDate) {
                count++
              }
            }
          })
        })
        if (TrialTask.value || ServicePackSuperAdmin || ServicePackAdmin) {
          state.showDialog = true
        } else if (count > 0) {
          const title = state.catalogTitle ? state.catalogTitle : 'ALL'
          ElMessage.error(
            $t('$deleteCatalogError', {
              catalog: title,
              count
            })
          )
          clearAllCheckbox()
        } else {
          state.showDialog = true
        }
      } else {
        ElMessage.error($t('$itemCheckboxIsEmpty'))
      }
    }

    const delItem = () => {
      const delParams = {
        market: state.market,
        unique_item_codes: cloneDeep(state.unique_item_codes),
        catalog_id: 0
      }
      deleteItems(delParams)
        .then((res) => {
          if (res.data.code === RESPONSE_CODE_SUCCESS) {
            queryData(curPage.value, true)
            ElMessage.success($t('$deleteItemComplete'))
          } else {
            ElMessage.error($t('$deleteItemFailed'))
          }
        })
        .catch((res) => {
          errorHandler(res)
        })
      state.showDialog = false
      clearAllCheckbox()
    }

    const catalogId = route.query?.catalogId

    const params = reactive({
      market: route.query?.Cpage,
      catalog_id: route.query?.catalogId,
      track_type: route.query?.type ? route.query?.type : '',
      sort_type: 'last_30_sales',
      order_type: 'desc'
    })

    const fetchItemData = async (type, info) => {
      if (type === 'order') {
        params.sort_type = info.prop
        params.order_type = info.order === 'descending' ? 'desc' : 'asc'
        defaultSort.value.prop = info.prop
        defaultSort.value.order = info.order
      } else if (type === 'category') {
        params.cid_path = info
      } else if (type === 'download') {
        const itemListData = await getItemListData()
        download(itemListData, info)
      }
      nextTick(() => {
        queryData(1, true)
      })
    }

    const getItemListData = async () => {
      params.page_size = totalNum.value

      const { data } = await getItemList(params)

      const header = [
        'asin',
        '商品名',
        '商品URL',
        'ジャンル',
        '価格',
        '広告出稿',
        '最近7日売上指数（千円）',
        '最近7日販売量（個数）',
        '最近14日売上指数（千円）',
        '最近14日販売量（個数）',
        '最近30日売上指数（千円）',
        '最近30日販売量（個数）',
        'レビュー数',
        '商品評価',
        '出品者数',
        'FBA数',
        'データ更新日時',
        '追加日時',
        '画像URL'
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
          element.asin,
          element.item_title,
          element.item_url,
          categoryString,
          element.avg_price,
          element.has_ads ? '有' : '無',
          Math.round(element.last_7_sales / 1000),
          element.last_7_num,
          Math.round(element.last_14_sales / 1000),
          element.last_14_num,
          Math.round(element.last_30_sales / 1000),
          element.last_30_num,
          element.review_num,
          element.review_rate,
          Number(element.shop_count),
          element.shop_fba_count,
          element.updated_at,
          element.notice_date,
          element.item_image
        ]
      })
      return [header, ...contentData]
    }

    const download = (data, info) => {
      if (info === 'csv') {
        downloadCsv(data)
      } else {
        downloadExcel(data)
      }
    }

    const generateNgList = (data) => {
      data.forEach((item) => {
        state.ngList.push(item.item_url)
      })
    }
    const resultFunction = (data) => {
      state.myCurPage = curPage.value
      nextTick(() => {
        generateNgList(data)
      })
      // filter word
      if (prop.filterKeywordRef !== '') {
        const filtered = data.filter(
          (data) =>
            data.item_title.includes(prop.filterKeywordRef) ||
            data.item_url.includes(prop.filterKeywordRef)
        )
        return filtered
      } else {
        const lvCid = ['lv5cid', 'lv4cid', 'lv3cid', 'lv2cid', 'lv1cid']
        const lvMessages = [
          '$filteredByCategoryLv5',
          '$filteredByCategoryLv4',
          '$filteredByCategoryLv3',
          '$filteredByCategoryLv2',
          '$filteredByCategoryLv1'
        ]

        for (let i = 0; i < lvCid.length; i++) {
          if (route.query[lvCid[i]]) {
            const filtered = data.filter((data) =>
              JSON.stringify(data.category).includes(
                String(route.query[lvCid[i]])
              )
            )
            ElMessage.success($t(lvMessages[i]))
            return filtered
          }
        }

        return data
      }
    }

    const getAllAuthPro = (auth) => {
      return store.getters['example/getAllAuthPro'](auth)
    }
    const linkTo = (name, state, query) => {
      router.push({ name, state, query })
    }

    watch(
      () => state.refresh,
      (newVal) => {
        if (newVal) {
          queryData(curPage.value, true)
        }
      }
    )
    watch(
      () => state.myCurPage,
      () => {
        clearAllCheckbox()
      }
    )

    const unescapeHtml = (str) => {
      if (typeof str !== 'string') return str

      const patterns = {
        '&lt;': '<',
        '&gt;': '>',
        '&amp;': '&',
        '&quot;': '"',
        '&#x27;': "'",
        '&#x60;': '`',
        '&times;': '×',
        '&plusmn;': '±',
        '&copy;': '©',
        '&reg;': '®',
        '&yen;': '¥',
        '&deg;': '°'
      }
      return str.replace(
        /&(lt|gt|amp|quot|#x27|#x60|times|plusmn|copy|reg|yen|deg);/g,
        function (match) {
          return patterns[match]
        }
      )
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
      step: 1,
      apiFunc: getItemList,
      params,
      resultFunc: resultFunction
    })

    return {
      unescapeHtml,
      resize,
      emitDownload,
      catalogId,
      loading,
      curPage,
      pageSize,
      tableData,
      totalNum,
      itemLimit,
      resData,
      queryData,
      openDialog,
      delItem,
      itemMoveToFolder,
      setMoveItem,
      fetchItemData,
      getAllAuthPro,
      linkTo,
      Tooltip,
      defaultSort,
      compare,
      pickupItems,
      clearItems,
      ...toRefs(params),
      ...toRefs(state)
    }
  }
})
</script>
<style lang="scss" scoped>
.compare-item {
  height: auto;
}

:deep(.el-form-item__label) {
  font-weight: bold;
  line-height: 250%;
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
  line-height: 120% !important;
}

:deep(.el-pagination) {
  margin-top: 0;
  padding-bottom: 8px;
  padding-top: 8px;
}

:deep(.el-form-item) {
  margin-bottom: 0;
}

:deep(.select-Width1 .el-select .el-input__wrapper) {
  margin-right: 4px;
  width: 240px;
}

:deep(.search-image) {
  height: auto;
  max-height: 60px !important;
  max-width: 60px;
  vertical-align: middle;
  width: auto;
}
</style>
