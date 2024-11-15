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
            :cell-style="cellStyle"
            :headerMethod="headerCellStyle"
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
  computed,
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
  RESPONSE_CODE_SUCCESS
} from '@/api/item.js'
import { $t } from '@/boot/i18n'
import {
  ChartFrame,
  NButton,
  NTable,
  ResultFrame,
  Tooltip
} from '@/components/'
import NSelect from '@/components/form/NSelect'
import { ItemNoticePanel, Vhtml } from '@/components/pages/item/'
import ItemConfirmDialog from '@/components/pages/item/itemList/partials/ItemConfirmDialog.vue'
import ItemDeleteItemDialog from '@/components/pages/item/itemList/partials/ItemDeleteItemDialog.vue'
import ItemCompareDialog from '@/pages/shop/compare/ItemCompareDialog.vue'
import ItemCompare from '@/pages/shop/list/compare/itemCompare.vue'
import store from '@/store/index.js'
import {
  getSmallImg,
  useMixPagination,
  downloadCsv,
  downloadExcel,
  numFormat
} from '@/util/'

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
      cid_path: route.query?.cid_path || '',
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
      myCurPage: null,
      compareRef: null,
      isAsin: false,
      filterData: []
    })

    // const checkInclude = (code) => {
    //   const arr = pickupItems.value || []
    //   return (
    //     arr.filter((item) => item.unique_item_code.includes(code)).length === 0
    //   )
    // }
    // const pushItems = (params) => {
    //   if (pickupItems.value?.length < 20) {
    //     state.compareRef.addItem(params)
    //   }
    // }
    function messageFor30days(date) {
      return dayjs(new Date(date).getTime() + 31 * 3600 * 24 * 1000).format(
        'YYYY-MM-DD' + 'より削除可'
      )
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
      let count = 0
      tableData.value.forEach((item) => {
        if (item.can_delete * 1 > 0) {
          count++
        }
      })
      if (state.unique_item_codes.length === count) {
        const el2 = document.getElementsByClassName('all-check')
        for (const element2 of el2) {
          element2.checked = true
        }
      }
    }
    const clearCheckbox = (name, uniqueItemCode) => {
      const index2 = state.checkedName.indexOf(name)
      state.checkedName.splice(index2, 1)
      const index3 = state.unique_item_codes.indexOf(uniqueItemCode)
      state.unique_item_codes.splice(index3, 1)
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
        catalog_id: route.query?.catalogId ?? 0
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
      cid_path: state.cid_path,
      sort_type: 'last_30_sales',
      order_type: 'desc',
      initPage: route.query?.catalogName ? 100 : 20
    })

    const fetchItemData = async (type, info) => {
      clearAllCheckbox()
      if (type === 'order') {
        params.sort_type = info.prop
        params.order_type = info.order === 'descending' ? 'desc' : 'asc'
        defaultSort.value.prop = info.prop
        defaultSort.value.order = info.order
        nextTick(() => {
          queryData(1, true)
        })
      } else if (type === 'category') {
        params.cid_path = info
        nextTick(() => {
          queryData(1, true)
        })
      } else if (type === 'download') {
        const itemListData = await getItemListData()
        download(itemListData, info)
      } else if (type === 'search') {
        params.title = info
        nextTick(() => {
          queryData(1, true)
        })
      } else if (type === 'asin') {
        params.title = info
        params.asin = info
        nextTick(() => {
          queryData(1, true)
        })
      }
    }

    const getItemListData = async () => {
      params.page_size = totalNum.value

      const { data } = await getItemList(params)
      params.page_size = 20

      const header = [
        'asin',
        '商品名',
        '商品URL',
        'ジャンル',
        '価格',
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
        'グループASIN',
        'グループASIN最近30日売上指数（千円）',
        'グループASIN最近30日販売量（個数）',
        'データ更新日時',
        '追加日時',
        '画像URL',
        'Remark'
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
          Math.round(element.last_7_sales / 1000),
          element.last_7_num,
          Math.round(element.last_14_sales / 1000),
          element.last_14_num,
          Math.round(element.last_30_sales / 1000),
          element.last_30_num,
          element.review_num,
          element.review_rate,
          Number(element.shop_count),
          Number(element.shop_fba_count),
          element.parent_asin,
          Math.round(element.group_last_30_sales / 1000),
          element.group_last_30_num,
          element.updated_at === '0000-00-00' ? '--' : element.updated_at,
          element.notice_date,
          element.item_image,
          element.content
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

    const isCancel = () => {
      return !!route.query?.catalogName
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
      apiFunc: getItemList,
      params,
      resultFunc: resultFunction,
      cancelMountedQuery: isCancel()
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
        {
          width: 80,
          prop: 'item_image',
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
          minWidth: 180,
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
                  class: 'table-title shop-hover-underline',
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
          minWidth: 115,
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
                        class: 'table-title shop-hover-underline',
                        onClick: () => {
                          const query = () => {
                            if (index === 0) {
                              ElMessage.success($t('$filteredByCategoryLv1'))
                              return {
                                Cpage: state.market,
                                cid_path: item,
                                page: 1,
                                catalogId: state.catalogId
                              }
                            } else if (index === 1) {
                              ElMessage.success($t('$filteredByCategoryLv2'))
                              return {
                                Cpage: state.market,
                                cid_path: item,
                                page: 1,
                                catalogId: state.catalogId
                              }
                            } else if (index === 2) {
                              ElMessage.success($t('$filteredByCategoryLv3'))
                              return {
                                Cpage: state.market,
                                cid_path: item,
                                page: 1,
                                catalogId: state.catalogId
                              }
                            } else if (index === 3) {
                              ElMessage.success($t('$filteredByCategoryLv4'))
                              return {
                                Cpage: state.market,
                                cid_path: item,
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
                            } else if (index === 5) {
                              ElMessage.success($t('$filteredByCategoryLv6'))
                              return {
                                Cpage: state.market,
                                cid_path: item,
                                page: 1,
                                catalogId: state.catalogId
                              }
                            } else if (index === 6) {
                              ElMessage.success($t('$filteredByCategoryLv7'))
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
          label: $t('$price3'),
          headerRender(h, _) {
            return (
              'span',
              {},
              [
                h('span', { style: 'line-height:20px;' }, $t('$price3')),
                h(Tooltip, {
                  msg: $t('$averagePriceDescription1')
                })
              ]
            )
          },
          minWidth: 44,
          prop: 'avg_price',
          align: 'right',
          fitColumn: true,
          sortable: 'custom',
          render(_, scope) {
            const price =
              scope.avg_price <= 0 ? '--' : numFormat(scope.avg_price)
            return price
          }
        },
        {
          label: $t('$lastSaleAll'),
          prop: 'last_total',
          children: [
            {
              label: $t('$7days'),
              headerRender(h, _) {
                return (
                  'span',
                  {},
                  [
                    h('span', { style: 'line-height:20px;' }, $t('$7days')),
                    h(Tooltip, {
                      msg: $t('$salesDescription', {
                        market: 'Amazon',
                        date: '7'
                      })
                    })
                  ]
                )
              },
              children: [
                {
                  label: $t('$sales'),
                  width: 70,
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
                  width: 70,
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
                return (
                  'span',
                  {},
                  [
                    h('span', { style: 'line-height:20px;' }, $t('$14days')),
                    h(Tooltip, {
                      msg: $t('$salesDescription', {
                        market: 'Amazon',
                        date: '14'
                      })
                    })
                  ]
                )
              },
              children: [
                {
                  label: $t('$sales'),
                  width: 70,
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
                  width: 70,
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
                return h('span', {}, [
                  h('span', { style: 'line-height:20px;' }, $t('$30days')),
                  h(Tooltip, {
                    msg: $t('$salesDescription', {
                      market: 'Amazon',
                      date: '30'
                    })
                  })
                ])
              },
              children: [
                {
                  label: $t('$sales'),
                  width: 70,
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
                  width: 70,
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
          minWidth: 40,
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
          minWidth: 40,
          fitColumn: true,
          align: 'right',
          prop: 'review_rate',
          sortable: 'custom'
        },
        {
          label: $t('$visitors'),
          minWidth: 30,
          fitColumn: true,
          align: 'right',
          prop: 'shop_count',
          sortable: 'custom'
        },
        {
          label: $t('$fba') + $t('$visitors'),
          minWidth: 40,
          fitColumn: true,
          align: 'right',
          prop: 'shop_fba_count',
          sortable: 'custom',
          render(_, scope) {
            const count =
              scope.shop_fba_count === 0 ? '--' : scope.shop_fba_count
            return count
          }
        },
        {
          label: $t('$group_asin'),
          minWidth: 40,
          align: 'right',
          fitColumn: true,
          prop: 'parent_asin'
        },
        {
          minWidth: 60,
          align: 'right',
          fitColumn: true,
          headerRender(h) {
            return h(
              <div class="b-flex flex-column flex-align-center">
                <span>{$t('$group_asin')}</span>
                <span>{$t('$group_asin_sales')}</span>
              </div>
            )
          },
          children: [
            {
              label: $t('$group_asin_last_30_sales'),
              width: 70,
              align: 'right',
              fitColumn: true,
              headerRender(h, _) {
                return h('div', {}, [
                  h('p', { style: 'margin-bottom:0px;' }, $t('$trend_index10')),
                  h('p', { style: 'margin-bottom:0px;' }, $t('$trend_table4P2'))
                ])
              },
              render(_, scope) {
                const count = numFormat(
                  scope.group_last_30_sales
                    ? scope.group_last_30_sales / 1000
                    : scope.group_last_30_sales
                )
                return count
              }
            },
            {
              label: $t('$group_asin_last_30_num'),
              width: 70,
              align: 'right',
              fitColumn: true,
              render(_, scope) {
                const count = numFormat(scope.group_last_30_num)
                return count
              }
            }
          ]
        },
        {
          label: $t('$updateTime'),
          width: 55,
          prop: 'updated_at',
          sortable: 'custom',
          render(h, scope) {
            if (scope.updated_at === '0000-00-00') {
              return '--'
            } else {
              return h(
                'span',
                { style: 'word-break: break-all' },
                scope?.updated_at
                  ? dayjs(scope.updated_at).format('YYYY-MM-DD')
                  : '--'
              )
            }
          }
        },
        {
          label: $t('$addTime'),
          width: 55,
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
        {
          label: $t('$operate'),
          width: 55,
          render(h, scope) {
            return h(() => [
              h(
                'a',
                {
                  class: 'shop-operate',
                  href: `${process.env.BASEURL}/v/item/asinTrend?Cpage=${
                    state.market
                  }&catalogId=${
                    state.catalogId
                  }&unique_item_code=${encodeURIComponent(
                    encodeURIComponent(scope.unique_item_code)
                  )}&asin=${scope.asin}`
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
                  style: 'display: inline-block; margin-bottom: 4px;',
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
                style: 'margin-right: 0px; transform: scale(1.4);'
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
                style: 'transform: scale(1.4);'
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
                    style: 'transform: scale(1.4);'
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

    const langStore = useStore()
    watch(
      () => langStore.state.lang.language,
      () => {
        getTableName()
      }
    )
    // if (isCancel) {
    //   fetchItemData('search', route.query.catalogName)
    // }
    function cellStyle({ row, column, rowIndex, columnIndex }) {
      if (state.market === 'amazon') {
        if (columnIndex === 16 || columnIndex === 17) {
          return {
            background: 'rgba(64, 158, 255, 0.2)'
          }
        }
      }
    }
    function headerCellStyle({ row, column, rowIndex, columnIndex }) {
      if (state.market === 'amazon') {
        if (
          (rowIndex === 0 && columnIndex === 11) ||
          (rowIndex === 1 && (columnIndex === 3 || columnIndex === 4))
        ) {
          return { background: 'rgba(64, 158, 255, 0.2)' }
        }
      }
    }

    onMounted(() => {
      getTableName()
    })

    return {
      cellStyle,
      headerCellStyle,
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
      editRemarkStatus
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
