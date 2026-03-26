<template>
  <ResultFrame>
    <ChartFrame
      :chartId="chartId"
      @resize="resize"
      @download="emitDownload"
      :collapse="false"
    >
      <template #title>
        <font-awesome-icon :icon="['fas', 'th-list']" class="b-mr-10" />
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
        <div class="q-mr-xs" v-if="getAllAuth('Download')">
          <NButton
            colorType="white"
            class="btn"
            @click.stop="fetchItemData('download', 'xls')"
          >
            <q-icon class="fas fa-download q-mr-xs"></q-icon>
            XLS DL
          </NButton>
        </div>
        <div class="q-mr-xs" v-if="getAllAuth('Download')">
          <NButton
            colorType="white"
            class="btn"
            @click.stop="fetchItemData('download', 'csv')"
          >
            <q-icon class="fas fa-download q-mr-xs"></q-icon>
            CSV DL
          </NButton>
        </div>
        <div class="q-mr-xs">
          <NButton colorType="white" @click.stop="openDialog()">
            <q-icon name="fas fa-minus-circle"></q-icon>
            {{ $t('$delete3') }}
          </NButton>
        </div>
        <div class="q-mr-md" v-if="!editRemarkStatus">
          <NButton colorType="white" @Click="changeRemarkStatus">
            <q-icon name="far fa-edit "></q-icon>
            {{ $t('$edit') }}
          </NButton>
        </div>
        <div class="q-mr-md" v-else>
          <NButton colorType="white" @Click="changeRemarkStatus">
            <q-icon name="fas fa-save"></q-icon>
            {{ $t('$save') }}
          </NButton>
        </div>
      </template>
      <template #content>
        <div class="table-content" v-loading2="loading">
          <NTable
            border
            stripe
            scrollbar-always-on
            ref="tableRef"
            :tableName="tableName"
            :tableData="tableData"
            :multipleSelect="true"
            :defaultSort="defaultSort"
            @checkSelect="selectAllCheckBox"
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
          <NSelectAddNewFolder
            v-model="catalog"
            :dataList="catalogList"
            class="select-Width1"
            @openModal="showCreateModal = true"
          ></NSelectAddNewFolder>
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
  <CreateFolderModal v-model="showCreateModal" @submit="handleCreateFolder" />
</template>
<script>
import {
  defineComponent,
  reactive,
  toRefs,
  toRaw,
  computed,
  inject,
  ref,
  watch,
  nextTick,
  onMounted
} from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useStore } from 'vuex'

import dayjs from 'dayjs'
import { ElMessage } from 'element-plus'
import { cloneDeep } from 'lodash'

import { useRemark } from './useRemark.js'

import {
  getItemList,
  getCatalogs,
  getCatalogList,
  deleteItems,
  moveItem,
  RESPONSE_CODE_SUCCESS,
  addCatalog,
  ITEM_URL
} from '@/api/item.js'
import { $t } from '@/boot/i18n'
import {
  ChartFrame,
  NButton,
  NTable,
  ResultFrame,
  Tooltip
} from '@/components/'
import CreateFolderModal from '@/components/form/CreateFolderModal.vue'
import NSelectAddNewFolder from '@/components/form/NSelectAddNewFolder'
import {
  ItemSetTrackItemBtn,
  ItemNoticePanel,
  Vhtml
} from '@/components/pages/item/'
import ItemConfirmDialog from '@/components/pages/item/itemList/partials/ItemConfirmDialog.vue'
import ItemDeleteItemDialog from '@/components/pages/item/itemList/partials/ItemDeleteItemDialog.vue'
import ItemCompareDialog from '@/pages/shop/compare/ItemCompareDialog.vue'
import ItemCompare from '@/pages/shop/list/compare/itemCompare.vue'
import store from '@/store/index.js'
import { getSmallImg, useMixPagination, numFormat } from '@/util/'
import { NDownLoad } from '@/util/download'
import {
  buildKeywordAnalysisQuery,
  buildKeywordAnalysisUrl
} from '@/util/keywordAnalysisToken'

export default defineComponent({
  name: 'ItemList',
  components: {
    ResultFrame,
    ChartFrame,
    NTable,
    NSelectAddNewFolder,
    CreateFolderModal,
    NButton,
    ItemDeleteItemDialog,
    ItemCompareDialog,
    ItemConfirmDialog,
    ItemNoticePanel,
    ItemCompare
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
      tableRef: null,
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
      cid_path: route.query?.cid_path,
      myCurPage: null,
      compareRef: null
    })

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
            state.catalog = state.catalogList[0].value
          }
        })
        .catch((res) => {
          errorHandler(res)
        })
    }

    const itemMoveToFolder = () => {
      if (state.checkedName.length > 0) {
        if (
          (route.query?.catalogId ? route.query?.catalogId * 1 : 0) ===
          state.catalog * 1
        ) {
          ElMessage.warning($t('$movedFailed'))
        } else {
          state.showMoveDialog = true
        }
      } else {
        ElMessage.warning($t('$itemCheckboxIsEmpty'))
      }
    }
    function messageFor30days(date) {
      return dayjs(new Date(date).getTime() + 31 * 3600 * 24 * 1000).format(
        'YYYY-MM-DD' + 'より削除可'
      )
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
            if (res.data.data.failure === 0) {
              ElMessage.success($t('$moved'))
            } else {
              ElMessage.error(
                $t('$movedFailed1', {
                  value: res.data.data.success,
                  value1: res.data.data.failure
                })
              )
            }
          }
          queryData(curPage.value, true)
        })
        .catch((res) => {
          errorHandler(res)
        })
      clearAllCheckboxStyle()
    }

    const selectAllCheckBox = (checked) => {
      // 全选
      state.unique_item_codes = []
      state.checkedName = []
      if (checked) {
        tableData.value.forEach((item) => {
          state.unique_item_codes.push(item.unique_item_code)
          state.checkedName.push(item.item_title)
        })
        const el = document.getElementsByClassName('each-check')
        for (const element of el) {
          element.checked = true
        }
      } else {
        const el = document.getElementsByClassName('each-check')
        for (const element of el) {
          element.checked = false
        }
      }
    }
    const selectEachCheckBox = (name, uniqueItemCode, checked) => {
      if (checked) {
        state.unique_item_codes.push(uniqueItemCode)
        state.checkedName.push(name)
        if (state.unique_item_codes.length === tableData.value.length) {
          const el2 = document.getElementsByClassName('all-check')
          for (const element2 of el2) {
            element2.checked = true
          }
        }
      } else {
        const el2 = document.getElementsByClassName('all-check')
        for (const element2 of el2) {
          element2.checked = false
        }
        state.unique_item_codes.splice(
          state.unique_item_codes.indexOf(uniqueItemCode),
          1
        )
        state.checkedName.splice(state.checkedName.indexOf(name), 1)
      }
    }
    // 清空全选
    function clearAllCheckboxStyle() {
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

    const NormalMember = computed(() => {
      if (store.getters['example/getAllAuth']('NormalMember')) {
        // 普通用户
        if (
          store.getters['example/getAllAuthInfo']('salesRole') ===
            'ServicePackSuperAdmin' ||
          store.getters['example/getAllAuthInfo']('salesRole') ===
            'ServicePackAdmin'
        ) {
          // 管理员模拟登陆
          return true
        } else {
          return false
        }
      } else {
        return true
      }
    })

    const openDialog = () => {
      if (state.unique_item_codes.length > 0) {
        const raw = toRaw(tableData)
        let count = 0
        state.unique_item_codes.forEach((item, index) => {
          raw.value.forEach((item2, index2) => {
            if (item2?.unique_item_code === item) {
              if (item2.can_delete * 1 < 1) {
                count++
              }
            }
          })
        })
        if (!NormalMember.value && count > 0) {
          const title = state.catalogTitle ? state.catalogTitle : 'ALL'
          ElMessage.error(
            $t('$deleteCatalogError', {
              catalog: title,
              count
            })
          )
          clearAllCheckboxStyle()
        } else {
          state.showDialog = true
        }
      } else {
        ElMessage.warning($t('$itemCheckboxIsEmpty'))
      }
    }
    const delItem = () => {
      const arr = []
      const raw = toRaw(tableData)
      state.unique_item_codes.forEach((item, index) => {
        raw.value.forEach((item2, index2) => {
          if (item2?.unique_item_code === item) {
            if (item2.can_delete * 1 > 0) {
              arr.push(item)
            }
          }
        })
      })
      const delParams = {
        market: state.market,
        unique_item_codes: arr,
        catalog_id: route.query?.catalogId ?? 0
      }
      deleteItems(delParams)
        .then((res) => {
          if (res.data.code === RESPONSE_CODE_SUCCESS) {
            queryData(curPage.value, true)
            if (res.data.data.failure > 0) {
              ElMessage.warning(
                $t('$deleteItemComplete1', {
                  value: res.data.data.success,
                  value1: res.data.data.failure
                })
              )
            } else {
              ElMessage.success($t('$deleteItemComplete'))
            }
          } else {
            ElMessage.error($t('$deleteItemFailed'))
          }
        })
        .catch((res) => {
          errorHandler(res)
        })
      state.showDialog = false
      clearAllCheckboxStyle()
    }

    const params = reactive({
      market: route.query?.Cpage || 'rakuten',
      catalog_id: route.query?.catalogId,
      track_type: route.query?.type ? route.query?.type : '',
      sort_type: 'last_30_sales',
      order_type: 'desc',
      cid_path: state.cid_path,
      title: undefined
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
        params.dl_type = info
        NDownLoad(params, ITEM_URL.GETITEMLIST, info)
      } else if (type === 'search') {
        params.title = info
      }
      queryData(1, true)
      clearAllCheckboxStyle()
    }

    const generateNgList = (data) => {
      state.ngList = []
      data.forEach((item) => {
        state.ngList.push(item.item_url)
      })
    }
    const resultFunction = (data) => {
      state.myCurPage = curPage.value
      nextTick(() => {
        generateNgList(data)
        data.forEach((item) => {
          // item.tags = str2Tags(item.content)
          // item.remark = str2Remark(item.content)
          item.remark = item.content
        })
      })
      return data
    }

    const getAllAuth = (auth) => {
      return store.getters['example/getAllAuth'](auth)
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
        clearAllCheckboxStyle()
      }
    )

    const langStore = useStore()
    watch(
      () => langStore.state.lang.language,
      () => {
        getTableName()
      }
    )

    onMounted(() => {
      getTableName()
    })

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
        '&deg;': '°',
        '&larr;': '←',
        '&uarr;': '↑',
        '&rarr;': '→',
        '&darr;': '↓',
        '&hellip;': '…'
      }
      return str.replace(
        /&(lt|gt|amp|quot|#x27|#x60|times|plusmn|copy|reg|yen|deg|larr|uarr|rarr|darr|hellip);/g,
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

    const { remarkCol, changeRemarkStatus, editRemarkStatus } = useRemark({
      market: state.market,
      catalogId: state.catalogId,
      tableData,
      queryData,
      curPage
    })
    const getTableName = () => {
      state.tableName = [
        {
          width: 80,
          prop: 'item_image',
          fixed: 'left',
          render(h, scope) {
            const img = scope.item_image ? scope.item_image : ''
            const url = getSmallImg(state.market, img)
            return h(() => [
              h('img', {
                src: url,
                class: 'img-pointer search-image',
                onClick: () => {
                  state.compareRef.addItem(scope)
                }
              })
            ])
          }
        },
        {
          label: $t('$itemName'),
          minWidth: 140,
          fixed: 'left',
          prop: 'item_title',
          sortable: 'custom',
          render(h, scope) {
            const trimmed =
              scope?.item_title?.length > 70
                ? scope?.item_title?.substring(0, 70) + '...'
                : scope.item_title
            return h(() => [
              h(
                'a',
                {
                  href: scope.item_url,
                  target: '_blank',
                  class: 'table-title',
                  title: scope?.item_title
                },
                [
                  h(Vhtml, {
                    msg: trimmed
                  })
                ]
              )
            ])
          }
        },
        {
          label: $t('$category'),
          minWidth: 80,
          prop: 'cid_path',
          sortable: 'custom',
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
                            const split = item.split('@')
                            const lv1cid = split[0] + '@' + split[1] + '@'
                            const lv2cid = lv1cid + split[2] + '@'
                            const lv3cid = lv2cid + split[3] + '@'
                            const lv4cid = lv3cid + split[4] + '@'
                            if (index === 0) {
                              ElMessage.success($t('$filteredByCategoryLv1'))
                              return {
                                Cpage: state.market,
                                cid_path: lv1cid,
                                page: 1,
                                catalogId: state.catalogId
                              }
                            } else if (index === 1) {
                              ElMessage.success($t('$filteredByCategoryLv2'))
                              return {
                                Cpage: state.market,
                                cid_path: lv2cid,
                                page: 1,
                                catalogId: state.catalogId
                              }
                            } else if (index === 2) {
                              ElMessage.success($t('$filteredByCategoryLv3'))
                              return {
                                Cpage: state.market,
                                cid_path: lv3cid,
                                page: 1,
                                catalogId: state.catalogId
                              }
                            } else if (index === 3) {
                              ElMessage.success($t('$filteredByCategoryLv4'))
                              return {
                                Cpage: state.market,
                                cid_path: lv4cid,
                                page: 1,
                                catalogId: state.catalogId
                              }
                            } else if (index === 4) {
                              ElMessage.success($t('$filteredByCategoryLv5'))
                              return {
                                Cpage: state.market,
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
            return h(() => [
              h('div', { class: 'table-category genre' }, [h(html)])
            ])
          }
        },
        {
          label: $t('$shopName'),
          minWidth: 90,
          prop: 'shop_title',
          render(h, scope) {
            const name = scope.shop_title !== '' ? scope.shop_title : '-'
            const url = scope.shop_url !== '' ? scope.shop_url : '#'
            return h(() => [
              h('div', {}, [
                h('a', { target: '_blank', class: 'table-title', href: url }, [
                  h(Vhtml, {
                    msg: name
                  })
                ])
              ])
            ])
          }
        },
        {
          label:
            route.query?.Cpage === 'amazon' ? $t('$price3') : $t('$price2'),
          minWidth: 60,
          prop: 'price',
          align: 'right',
          fitColumn: true,
          sortable: 'custom',
          render(_, scope) {
            return numFormat(scope.price)
          }
        },
        {
          label: $t('$price_date'),
          minWidth: 60,
          align: 'right',
          fitColumn: true,
          render(h, scope) {
            if (!scope.price_date) {
              return '--'
            } else {
              return dayjs(scope.price_date).format('YYYY-MM-DD')
            }
          },
          headerRender(h) {
            return (
              <div>
                <span> {$t('$price_date')}</span>
                <Tooltip msg={$t('$price_date_tooltip')}></Tooltip>
              </div>
            )
          }
        },
        {
          label: $t('$advertise'),
          minWidth: 30,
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
        },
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
        },
        {
          label: $t('$point'),
          minWidth: 25,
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
        {
          label: $t('$lastSaleAll'),
          prop: 'last_total',
          children: [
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
              children: [
                {
                  label: $t('$sales'),
                  minWidth: 70,
                  align: 'right',
                  prop: 'last_7_sales',
                  sortable: 'custom',
                  fitColumn: true,
                  render(_, scope) {
                    return numFormat((scope.last_7_sales * 1) / 1000)
                  }
                },
                {
                  label: $t('$quantity'),
                  minWidth: 70,
                  align: 'right',
                  prop: 'last_7_num',
                  sortable: 'custom',
                  fitColumn: true,
                  render(_, scope) {
                    return numFormat(scope.last_7_num)
                  }
                }
              ]
            },
            {
              label: $t('$14days'),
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
                  minWidth: 70,
                  align: 'right',
                  prop: 'last_14_sales',
                  sortable: 'custom',
                  fitColumn: true,
                  render(_, scope) {
                    return numFormat((scope.last_14_sales * 1) / 1000)
                  }
                },
                {
                  label: $t('$quantity'),
                  minWidth: 70,
                  align: 'right',
                  prop: 'last_14_num',
                  sortable: 'custom',
                  fitColumn: true,
                  render(_, scope) {
                    return numFormat(scope.last_14_num)
                  }
                }
              ]
            },
            {
              label: $t('$30days'),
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
                  minWidth: 70,
                  align: 'right',
                  prop: 'last_30_sales',
                  sortable: 'custom',
                  fitColumn: true,
                  render(_, scope) {
                    return numFormat((scope.last_30_sales * 1) / 1000)
                  }
                },
                {
                  label: $t('$quantity'),
                  minWidth: 70,
                  align: 'right',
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
        {
          label: $t('$reviewNum2'),
          minWidth: 45,
          fitColumn: true,
          align: 'right',
          prop: 'review_num',
          sortable: 'custom',
          render(_, scope) {
            return numFormat(scope.review_num)
          }
        },
        {
          label: $t('$evaluation'),
          minWidth: 45,
          fitColumn: true,
          align: 'right',
          prop: 'review_rate',
          sortable: 'custom'
        },
        {
          label: $t('$addTime'),
          minWidth: 90,
          prop: 'notice_date',
          sortable: 'custom',
          render(h, scope) {
            if (scope.notice_date === '0000-00-00 00:00:00') {
              return '--'
            } else {
              return h('div', {}, [
                h(
                  'p',
                  { style: 'margin:0px;' },
                  dayjs(scope.notice_date).format('YYYY-MM-DD')
                ),
                h(
                  'p',
                  { style: 'margin:0px;' },
                  dayjs(scope.notice_date).format('HH:mm:ss')
                )
              ])
            }
          }
        },
        {
          label: $t('$track'),
          width: 80,
          prop: 'index',
          render(h, scope) {
            return h('div', {}, [
              h(ItemSetTrackItemBtn, {
                market: state.market,
                unique_item_code: scope.unique_item_code,
                track_type: 'title',
                value: scope.status?.price_title ? $t('$open') : $t('$close'),
                bool: scope.status?.title_track,
                type: $t('$nameOmit'),
                key: scope
              }),
              h(ItemSetTrackItemBtn, {
                market: state.market,
                unique_item_code: scope.unique_item_code,
                track_type: 'price',
                value: scope.status?.price_track ? $t('$open') : $t('$close'),
                bool: scope.status?.price_track,
                type: $t('$priceOmit'),
                key: scope
              }),
              h(
                'a',
                {
                  class: 'search-rank-btn',
                  href: buildKeywordAnalysisUrl(
                    `${process.env.BASEURL}/v/item/keywordAnalysis`,
                    {
                      Cpage: state.market,
                      catalogId: state.catalogId,
                      unique_item_code: scope.unique_item_code,
                      tab: 'track'
                    }
                  ),
                  onClick: (e) => {
                    if (!e.ctrlKey && !e.metaKey) {
                      e.preventDefault()
                      router.push({
                        name: 'itemKeywordAnalysis',
                        query: buildKeywordAnalysisQuery({
                          Cpage: state.market,
                          catalogId: state.catalogId,
                          unique_item_code: scope.unique_item_code,
                          tab: 'track'
                        })
                      })
                    }
                  }
                },
                '検索順位'
              )
            ])
          }
        },
        {
          label: $t('$operate'),
          width: 55,
          render(h, scope) {
            return h(() => [
              h(
                'a',
                {
                  class: 'shop-operate',
                  href: `${process.env.BASEURL}/v/item/detail?Cpage=${
                    state.market
                  }&catalogId=${
                    state.catalogId
                  }&unique_item_code=${encodeURIComponent(
                    scope.unique_item_code
                  )}&catalogTitle=${
                    state.catalogTitle
                  }&itemTitle=${encodeURIComponent(scope.item_title)}`,
                  target: ''
                },
                $t('$shop_operate')
              )
            ])
          }
        },
        remarkCol,
        {
          headerRender(h) {
            const vnode = h('div', [
              h(
                'label',
                {
                  style:
                    'display: inline-block; margin-bottom: 4px;margin-right: 5px;',
                  for: 'checkAll'
                },
                $t('$choose')
              ),
              h('input', {
                type: 'checkbox',
                id: 'checkAll',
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
          width: 60,
          render(h, scope) {
            if (scope.can_delete) {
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
            } else {
              const vnode = h(
                'div',
                {
                  style:
                    'display:flex;flex-flow: row nowrap;  align-items: center;justify-content:center ;'
                },
                [
                  h('input', {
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
                  }),
                  h(Tooltip, {
                    msg: messageFor30days(scope.notice_date)
                  })
                ]
              )
              return vnode
            }
          }
        }
      ]
    }

    const showCreateModal = ref(false)
    const handleCreateFolder = async (folderName) => {
      try {
        const params = {
          market: state.market,
          catalog_title: folderName
        }
        const res = await addCatalog(params)
        const id = res.data.data.catalog_id
        if (res.data.code === RESPONSE_CODE_SUCCESS) {
          const newCatalogId = res.data.data.catalog_id
          ElMessage({
            message: `<a href="/v/item/itemList?Cpage=${
              state.market
            }&catalogId=${newCatalogId}" style="color: #409EFF">${folderName}</a>：${$t(
              '$added3'
            )}`,
            type: 'success',
            dangerouslyUseHTMLString: true
          })
          await refreshCatalogList(newCatalogId)
        }
        state.catalog = id
      } catch (e) {
        console.error(e)
      }
    }

    const refreshCatalogList = async (selectedCatalogId = null) => {
      try {
        const res = await getCatalogs({ market: state.market })
        if (res.data.code === RESPONSE_CODE_SUCCESS) {
          const resData = res.data.data
          state.catalogList = resData.list.map((item) => ({
            value: item.catalog_id,
            label: item.catalog_title
          }))

          if (selectedCatalogId) {
            state.catalog = selectedCatalogId
          } else if (route?.query?.catalogId > 0) {
            state.catalog = route.query.catalogId
          } else if (state.catalogList.length > 0) {
            state.catalog = state.catalogList[0].value
          }
        }
      } catch (e) {
        errorHandler(e)
      }
    }

    watch(
      () => curPage,
      (newVal) => {
        tableData.value.forEach((item) => {
          item.isChecked = false
        })
        state.tableRef.clearSelection()
      }
    )

    return {
      unescapeHtml,
      generateNgList,
      resize,
      emitDownload,
      loading,
      curPage,
      pageSize,
      tableData,
      selectAllCheckBox,
      totalNum,
      resData,
      queryData,
      itemLimit,
      openDialog,
      delItem,
      itemMoveToFolder,
      setMoveItem,
      fetchItemData,
      getAllAuth,
      linkTo,
      Tooltip,
      defaultSort,
      compare,
      pickupItems,
      clearItems,
      ...toRefs(params),
      ...toRefs(state),
      changeRemarkStatus,
      editRemarkStatus,
      showCreateModal,
      handleCreateFolder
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

:deep(.el-table .cell a.table-title) {
  color: #3a6fab;
}

:deep(.el-table .cell a.table-title:hover) {
  color: #23527c;
}

:deep(.el-table .cell .genre) {
  line-height: 1.4286;
}

:deep(.el-table th .cell) {
  line-height: 120% !important;
  padding: 4px 0;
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

// maybe global style
.button-new-tag {
  height: 28px !important;
  padding: 7px !important;
}

:deep(.search-rank-btn) {
  display: block;
  background-color: #ffa042 !important;
  color: #fff !important;
  text-align: center;
  border-radius: 5px;
  padding: 4px 8px;
  margin: 7px auto;
  font-size: 12px;
  font-weight: bold;
  text-decoration: none !important;
  cursor: pointer;
  box-shadow: 0 2px 2px rgb(0 0 0 / 40%);
  text-shadow: 0 1px 0 rgb(0 0 0 / 50%);
  transition: background-color 0.2s ease;

  &:hover {
    background-color: #e8922e !important;
    color: #fff !important;
  }
}
</style>
