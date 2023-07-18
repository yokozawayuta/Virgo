<template>
  <ResultFrame>
    <ChartFrame
      :chartId="chartId"
      @resize="resize"
      @download="emitDownload"
      :collapse="false"
    >
      <template #title>
        <q-icon name="fas fa-list"></q-icon>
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
  <ItemComparisonMethodDescriptionDialog />
  <ItemConfirmDialog @moveItem="setMoveItem" />
  <ItemNoticePanel v-if="tableData.length > 0" />
  <ItemCompare />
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
  nextTick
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
  ITEM_URL,
  RESPONSE_CODE_SUCCESS
} from 'src/api/item.js'
import { $t } from 'src/boot/i18n'
import store from 'src/store/index.js'
import { getSmallImg, useMixPagination, numFormat, NDownLoad } from 'src/util/'

import {
  ChartFrame,
  NButton,
  NTable,
  ResultFrame,
  Tooltip
} from 'src/components/'
import NSelect from 'src/components/form/NSelect'
import {
  ItemCompare,
  ItemComparisonMethodDescriptionDialog,
  ItemSetTrackItemBtn,
  ItemNoticePanel,
  Vhtml
} from 'src/components/pages/item/'
import ItemConfirmDialog from 'src/components/pages/item/itemList/partials/ItemConfirmDialog.vue'
import ItemDeleteItemDialog from 'src/components/pages/item/itemList/partials/ItemDeleteItemDialog.vue'

export default defineComponent({
  name: 'ItemList',
  components: {
    ResultFrame,
    ChartFrame,
    NTable,
    NSelect,
    NButton,
    ItemDeleteItemDialog,
    ItemComparisonMethodDescriptionDialog,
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
      tableName: [],
      cid_path: route.query?.cid_path
    })
    // end of state

    state.tableName.push(
      // image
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
      // itemTitle
      {
        label: $t('$itemName'),
        minWidth: 170,
        prop: 'item_title',
        render(h, scope) {
          const trimmed =
            scope?.item_title?.length > 70
              ? scope?.item_title?.substring(0, 70) + '...'
              : scope.item_title
          return h(
            ElTooltip,
            {
              content: scope.item_title + '(' + $t('$externalLink') + ')',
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
                  title: trimmed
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
        minWidth: 110,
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
                          // 階層は@まで含む
                          // 1%230@1%23100316@1%23100356@1%23303017@1%23408249@1%23408251@
                          const split = item.split('@')
                          if (index === 0) {
                            ElMessage.success($t('$filteredByCategoryLv1'))
                            return {
                              Cpage: state.market,
                              // lv1cid: item.replace('@', '').split('#')[2],
                              cid_path: split[0] + '@' + split[1] + 'a',
                              page: 1,
                              catalogId: state.catalogId
                            }
                          } else if (index === 1) {
                            ElMessage.success($t('$filteredByCategoryLv2'))
                            return {
                              Cpage: state.market,
                              // lv2cid: item.replace('@', '').split('#')[3],
                              cid_path:
                                split[0] +
                                '@' +
                                split[1] +
                                '@' +
                                split[2] +
                                '@',
                              page: 1,
                              catalogId: state.catalogId
                            }
                          } else if (index === 2) {
                            ElMessage.success($t('$filteredByCategoryLv3'))
                            return {
                              Cpage: state.market,
                              // lv3cid: item.replace('@', '').split('#')[4],
                              cid_path:
                                split[0] +
                                '@' +
                                split[1] +
                                '@' +
                                split[2] +
                                '@' +
                                split[3] +
                                '@',
                              page: 1,
                              catalogId: state.catalogId
                            }
                          } else if (index === 3) {
                            ElMessage.success($t('$filteredByCategoryLv4'))
                            return {
                              Cpage: state.market,
                              // lv4cid: item.replace('@', '').split('#')[5],
                              cid_path:
                                split[0] +
                                '@' +
                                split[1] +
                                '@' +
                                split[2] +
                                '@' +
                                split[3] +
                                '@' +
                                split[4] +
                                '@',
                              page: 1,
                              catalogId: state.catalogId
                            }
                          } else if (index === 4) {
                            ElMessage.success($t('$filteredByCategoryLv5'))
                            return {
                              Cpage: state.market,
                              // lv5cid: item.replace('@', '').split('#')[6],
                              cid_path: item,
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
          return h('div', { class: 'table-category' }, [h(html)])
        }
      },
      // shop name
      {
        label: $t('$shopName'),
        minWidth: 50,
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
                h('a', { target: '_blank', href: scope.shop_url }, [
                  h(Vhtml, {
                    msg: scope.shop_title
                  })
                ])
              ])
            ]
          )
        }
      },
      // price
      {
        label: route.query?.Cpage === 'amazon' ? $t('$price3') : $t('$price2'),
        width: 90,
        prop: 'price',
        sortable: 'custom',
        render(_, scope) {
          return numFormat(scope.price)
        }
      },
      // ads
      {
        label: $t('$advertise'),
        width: 45,
        prop: 'has_ads',
        render(h, scope) {
          return h('div', {}, [
            h(
              'span',
              {
                class: scope.has_ads === true ? 'postage-yellow' : ''
              },
              scope.has_ads === true ? $t('$have') : ''
            )
          ])
        }
      }
    )
    if (state.market === 'rakuten') {
      state.tableName.push(
        // fee
        {
          label: $t('$freePostage'),
          minWidth: 30,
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
        // stock
        {
          label: $t('$inventory'),
          minWidth: 30,
          prop: 'has_inventory',
          render(h, scope) {
            return h('div', {}, [
              h(
                'span',
                {
                  class:
                    scope.has_inventory === true
                      ? 'postage-green'
                      : 'postage-red'
                },
                scope.has_inventory === true
                  ? $t('$isInventory')
                  : $t('$notInventory')
              )
            ])
          }
        }
      )
    }
    state.tableName.push(
      // point
      {
        label: $t('$point'),
        minWidth: 30,
        prop: 'point',
        sortable: 'custom',
        render(h, scope) {
          return h('div', {}, [
            h(
              'span',
              {},
              scope.point !== '' ? scope.point + $t('$pointUnit') : ''
            )
          ])
        }
      },
      // sales
      {
        label: $t('$lastSaleAll'),
        minWidth: 400,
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
                      market: $t('$rakuten'),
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
            width: 80,
            children: [
              {
                label: $t('$sales'),
                width: 70,
                prop: 'last_7_sales',
                sortable: 'custom',
                fitColumn: true,
                render(_, scope) {
                  return numFormat((scope.last_7_sales * 1) / 1000)
                }
              },
              {
                label: $t('$quantity'),
                width: 70,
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
            width: 80,
            headerRender(h, _) {
              const messageFor14days = () => {
                switch (state.market) {
                  case 'rakuten':
                    return $t('$salesDescription', {
                      market: $t('$rakuten'),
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
                width: 70,
                prop: 'last_14_sales',
                sortable: 'custom',
                fitColumn: true,
                render(_, scope) {
                  return numFormat((scope.last_14_sales * 1) / 1000)
                }
              },
              {
                label: $t('$quantity'),
                width: 70,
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
            width: 80,
            headerRender(h, _) {
              const messageFor30days = () => {
                switch (state.market) {
                  case 'rakuten':
                    return $t('$salesDescription', {
                      market: $t('$rakuten'),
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
                width: 70,
                prop: 'last_30_sales',
                sortable: 'custom',
                fitColumn: true,
                render(_, scope) {
                  return numFormat((scope.last_30_sales * 1) / 1000)
                }
              },
              {
                label: $t('$quantity'),
                width: 70,
                prop: 'last_30_num',
                sortable: 'custom',
                fitColumn: true,
                render(_, scope) {
                  return numFormat(scope.last_30_num)
                }
              }
            ]
          }
        ],
        width: 360
      },
      // review
      {
        label: $t('$reviewNum2'),
        width: 60,

        prop: 'review_num',
        sortable: 'custom'
      },
      // rating
      {
        label: $t('$evaluation'),
        width: 45,
        prop: 'review_rate',
        sortable: 'custom'
      },
      // date
      {
        label: $t('$addTime'),
        width: 90,
        prop: 'notice_date',
        sortable: 'custom',
        render(h, scope) {
          return dayjs(scope.notice_date).format('YYYY-MM-DD')
        }
      },
      // tracking switch
      {
        label: $t('$track'),
        width: 80,
        prop: 'index',
        fixed: 'right',
        render(h, scope) {
          return h('div', {}, [
            h(ItemSetTrackItemBtn, {
              market: state.market,
              unique_item_code: scope.unique_item_code,
              track_type: 'price',
              value: scope.status?.price_track ? $t('$open') : $t('$close'),
              bool: scope.status?.price_track,
              type: $t('$priceOmit')
            }),
            h(ItemSetTrackItemBtn, {
              market: state.market,
              unique_item_code: scope.unique_item_code,
              track_type: 'title',
              value: scope.status?.price_title ? $t('$open') : $t('$close'),
              bool: scope.status?.title_track,
              type: $t('$nameOmit')
            })
          ])
        }
      },
      // operation
      {
        label: $t('$operate'),
        width: 55,
        fixed: 'right',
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
                      Cpage: state.market,
                      catalogId: state.catalogId,
                      catalogTitle: state.catalogTitle,
                      unique_item_code: scope.unique_item_code,
                      platform_shop_code: ''
                    }
                    const query = {
                      Cpage: state.market,
                      catalogId: state.catalogId,
                      unique_item_code: scope.unique_item_code,
                      platform_shop_code: ''
                    }
                    linkTo('itemRankTrend', myState, query)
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
              style: 'margin-right: 0px; transform: scale(1.4);',
              name: 'checkbox'
            })
          ])
          return vnode
        },
        label: $t('$choose'),
        width: 30,
        fixed: 'right',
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
            style: 'transform: scale(1.4);',
            name: 'checkbox'
          })
          return vnode
        }
      }
    )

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
        ElMessage.warning($t('$itemCheckboxIsEmpty'))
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
        if (count > 0) {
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
        ElMessage.warning($t('$itemCheckboxIsEmpty'))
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
    }

    const params = reactive({
      market: route.query?.Cpage || 'rakuten',
      catalog_id: route.query?.catalogId,
      track_type: route.query?.type ? route.query?.type : '',
      sort_type: 'last_30_sales',
      order_type: 'desc',
      cid_path: state.cid_path
    })

    const fetchItemData = (type, info) => {
      if (type === 'order') {
        params.sort_type = info.prop
        params.order_type = info.order === 'descending' ? 'desc' : 'asc'
        defaultSort.value.prop = info.prop
        defaultSort.value.order = info.order
      } else if (type === 'category') {
        params.cid_path = info
      } else if (type === 'download') {
        NDownLoad({ ...params, dl_type: info }, ITEM_URL.GETITEMLIST, info)
      }
      queryData(1, true)
    }

    const generateNgList = (data) => {
      data.forEach((item) => {
        state.ngList.push(item.item_url)
      })
    }
    const resultFunction = (data) => {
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
        // const lvCid = ['lv5cid', 'lv4cid', 'lv3cid', 'lv2cid', 'lv1cid']
        // const lvMessages = [
        //   '$filteredByCategoryLv5',
        //   '$filteredByCategoryLv4',
        //   '$filteredByCategoryLv3',
        //   '$filteredByCategoryLv2',
        //   '$filteredByCategoryLv1'
        // ]

        // for (let i = 0; i < lvCid.length; i++) {
        //   if (route.query[lvCid[i]]) {
        //     const filtered = data.filter((data) =>
        //       JSON.stringify(data.category).includes(
        //         String(route.query[lvCid[i]])
        //       )
        //     )
        //     ElMessage.success($t(lvMessages[i]))
        //     return filtered
        //   }
        // }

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
      generateNgList,
      resize,
      emitDownload,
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

:deep(.el-table th .cell) {
  line-height: 120% !important;
  padding: 4px 0;
}

:deep(.el-table td.el-table__cell) {
  // padding: 2px 0;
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

:deep(.postage-yellow) {
  background-color: #f0ad4e;
  color: #fff;
  display: inline-block;
  padding: 0 2px;
}
</style>
