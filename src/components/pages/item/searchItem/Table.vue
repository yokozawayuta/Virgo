<template>
  <ResultFrame>
    <div class="b-flex b-justify-end">
      <el-form class="form" label-position="right" label-width="120px">
        <el-form-item :label="$t('$noticeToFolder')">
          <NSelectAddNewFolder
            v-model="catalog"
            :dataList="catalogList"
            class="select-Width1"
            @openModal="showCreateModal = true"
          ></NSelectAddNewFolder>
        </el-form-item>
      </el-form>
    </div>
    <ChartFrame
      :chartId="chartId"
      @resize="resize"
      @download="emitDownload"
      :collapse="false"
    >
      <template #title>
        <font-awesome-icon :icon="['fas', 'th-list']" class="b-mr-10" />
      </template>
      <template #btns>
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
        <div class="q-mr-md" v-if="getAllAuth('Download')">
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
            <q-icon class="fas fa-plus-circle q-mr-xs"></q-icon>
            {{ $t('$track') }}
          </NButton>
        </div>
      </template>
      <template #content>
        <div class="table-content" v-loading2="loading">
          <NTable
            border
            stripe
            scrollbar-always-on
            :tableData="tableData"
            :tableName="tableName"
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
            @click="scrollIntoView"
          />
        </div>
      </template>
    </ChartFrame>
  </ResultFrame>
  <ItemNoticePanel v-if="tableData.length > 0" />
  <ItemNoticeDialog
    :unique_item_codes="unique_item_codes"
    :showDialog="showDialog"
    @callback="queryData(1, true)"
  />
  <ItemCompare @compare="compare" ref="compareRef"></ItemCompare>
  <CreateFolderModal v-model="showCreateModal" @submit="handleCreateFolder" />
</template>
<script>
import {
  defineComponent,
  inject,
  reactive,
  toRefs,
  ref,
  computed,
  watch
} from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useStore } from 'vuex'

import dayjs from 'dayjs'
import { ElMessage } from 'element-plus'
import { cloneDeep } from 'lodash'

import {
  searchItem,
  getCatalogs,
  getCatalogList,
  ITEM_URL,
  RESPONSE_CODE_SUCCESS,
  addCatalog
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
  ItemNoticeDialog,
  ItemNoticePanel,
  Vhtml
} from '@/components/pages/item/'
import { getLocal } from '@/pages/shop/list/compare/compare'
import ItemCompare from '@/pages/shop/list/compare/itemCompare.vue'
import store from '@/store/index.js'
import { NDownLoad } from '@/util/download'
import { getSmallImg } from '@/util/getSmallImg.js'
import { useMixPagination } from '@/util/mixPagination.js'
import { numFormat } from '@/util/numFormat'

export default defineComponent({
  inheritAttrs: false,
  name: 'searchItemTable',
  components: {
    ResultFrame,
    ChartFrame,
    NTable,
    NButton,
    NSelectAddNewFolder,
    CreateFolderModal,
    ItemNoticeDialog,
    ItemNoticePanel,
    ItemCompare
  },
  injects: [
    'compareItems',
    'searchParams',
    'searchItem',
    'selectedCatalogId',
    'uniqueItemCodes',
    'checkedName',
    'showDialog',
    'formSize'
  ],
  props: {
    categoryTitles: {}
  },
  emits: ['download'],
  setup(props, { emit }) {
    const router = useRouter()
    const route = useRoute()
    const defaultSort = ref({
      prop: 'last_30_sales',
      order: 'descending'
    })
    const emitDownload = (type) => {
      emit('download', type)
    }
    const resize = () => {
      const size = document.documentElement.offsetWidth / 5.6
      state.formSize = size
    }
    const pickupItems = ref(inject('compareItems'))
    const state = reactive({
      catalogId: history.state.catalogId ? history.state.catalogId : 0,
      catalogName: history.state.catalogName
        ? history.state.catalogName
        : 'ALL',
      params: inject('searchParams'),
      chartId: 'searchItem',
      catalog: inject('selectedCatalogId'),
      catalogList: [],
      market: route.query?.Cpage || 'rakuten',
      unique_item_codes: inject('uniqueItemCodes'),
      checkedName: inject('checkedName'),
      showDialog: inject('showDialog'),
      formSize: inject('formSize'),
      tableName: [],
      myCurPage: 1,
      compareRef: null
    })
    if (getLocal(state.market + 'itemSearchCondition')) {
      state.myCurPage = getLocal(state.market + 'itemSearchCondition').curPage
    }
    const statSimple = computed(() =>
      store.getters['example/getAllAuth']('StatSimple')
    )

    const getTableName = () => {
      state.tableName = []
      state.tableName.push(
        {
          width: 80,
          fixed: 'left',
          prop: 'item_image',
          render(h, scope) {
            const img = scope.item_image ? scope.item_image : ''
            const url = getSmallImg(state.market, img)
            return h(() => [
              h('img', {
                src: url,
                class: 'search-image img-pointer',
                onClick: () => {
                  state.compareRef.addItem(scope)
                }
              })
            ])
          }
        },
        {
          label: $t('$itemName'),
          width: 'auto',
          fixed: 'left',
          prop: 'item_title',
          render(h, scope) {
            const trimmed =
              scope?.item_title?.length > 60
                ? scope.item_title.substring(0, 60) + '...'
                : scope.item_title

            return h(() => [
              h(
                'a',
                {
                  href: scope.item_url,
                  target: '_blank',
                  class: 'shop-hover-underline',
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
          label: $t('$shopName'),
          minWidth: 75,
          prop: 'shop_url',
          render(h, scope) {
            return h(() => [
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
            ])
          }
        },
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
                        class: 'genre-text'
                      },
                      scope?.category[item]
                    )
                  ])
                )
              }
            }
            return h('div', { class: 'table-category genre' }, [h(html)])
          }
        },
        {
          label: $t('$price2'),
          minWidth: 60,
          prop: 'price',
          sortable: 'custom',
          align: 'right',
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
          minWidth: 24,
          prop: 'has_ads',
          render(h, scope) {
            return h('div', { class: 'test' }, [
              h(
                'span',
                {
                  class: scope.has_ads ? 'postage-yellow' : ''
                },
                scope.has_ads ? $t('$have') : ''
              )
            ])
          }
        }
      )
      state.tableName.push({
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
      })
      if (statSimple.value) {
        state.tableName.push({
          label: $t('$inventory'),
          minWidth: 24,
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
        })
      }
      state.tableName.push(
        {
          label: $t('$point'),
          minWidth: 24,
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
                const oneWeek = () => {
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
                    h('span', {}, $t('$7days')),
                    h(Tooltip, {
                      msg: oneWeek()
                    })
                  ]
                )
              },
              children: [
                {
                  label: $t('$sales'),
                  width: 70,
                  prop: 'last_7_sales',
                  align: 'right',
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
                  align: 'right',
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
                const twoWeeks = () => {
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
                    h('span', {}, $t('$14days')),
                    h(Tooltip, {
                      msg: twoWeeks()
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
                  align: 'right',
                  fitColumn: true,
                  render(_, scope) {
                    return numFormat((scope.last_14_sales * 1) / 1000)
                  }
                },
                {
                  label: $t('$quantity'),
                  width: 70,
                  prop: 'last_14_num',
                  align: 'right',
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
                const oneMonth = () => {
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
                  h('span', {}, $t('$30days')),
                  h(Tooltip, {
                    msg: oneMonth()
                  })
                ])
              },
              children: [
                {
                  label: $t('$sales'),
                  width: 70,
                  prop: 'last_30_sales',
                  sortable: 'custom',
                  align: 'right',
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
          minWidth: 55,
          prop: 'review_num',
          fitColumn: true,
          sortable: 'custom',
          align: 'right',
          render(_, scope) {
            return numFormat(scope.review_num)
          }
        },
        {
          label: $t('$evaluation'),
          minWidth: 36,
          prop: 'review_rate',
          fitColumn: true,
          sortable: 'custom',
          align: 'right',
          render(_, scope) {
            return numFormat(scope.review_rate, 2)
          }
        },
        {
          label: $t('$trackCount'),
          minWidth: 24,
          prop: 'track_count',
          align: 'right'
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
                  )}`,
                  target: ''
                },
                $t('$shop_operate')
              )
            ])
          }
        },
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
          width: 30,
          render(h, scope) {
            const vnode = h('input', {
              type: 'checkbox',
              onChange(event) {
                selectEachCheckBox(
                  scope.unique_item_code,
                  scope.item_title,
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
      )
    }
    getTableName()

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
            const catalog = route?.query?.catalogId
            if (catalog && catalog > 0) {
              state.catalog = catalog
            } else {
              state.catalog = state.catalogList[0].value
            }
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
    const getAllAuth = (auth) => {
      return store.getters['example/getAllAuth'](auth)
    }
    /**
     * checkbox
     * */
    const selectAllCheckBox = (checked) => {
      if (checked) {
        checkAllCheckbox()
      } else {
        clearAllCheckbox()
      }
    }
    const selectEachCheckBox = (uniqueItemCode, name, checked) => {
      if (checked) {
        checkCheckbox(uniqueItemCode, name)
      } else {
        clearCheckbox(uniqueItemCode, name)
      }
    }
    const checkAllCheckbox = () => {
      state.unique_item_codes = []
      state.checkedName = []

      for (const element of tableData.value) {
        state.unique_item_codes.push(element?.unique_item_code)
        state.checkedName.push(element?.item_title)
      }
      const el = document.getElementsByClassName('each-check')
      for (const element of el) {
        element.checked = true
      }
    }
    const clearAllCheckbox = () => {
      state.unique_item_codes = []
      state.checkedName = []
      const el = document.getElementsByClassName('each-check')
      for (const element of el) {
        element.checked = false
      }
      const el2 = document.getElementsByClassName('all-check')
      for (const element2 of el2) {
        element2.checked = false
      }
    }
    const checkCheckbox = (uniqueItemCode, name) => {
      state.unique_item_codes.push(uniqueItemCode)
      state.checkedName.push(name)
      if (state.unique_item_codes.length === tableData.value.length) {
        const el2 = document.getElementsByClassName('all-check')
        for (const element2 of el2) {
          element2.checked = true
        }
      }
    }
    const clearCheckbox = (uniqueItemCode, name) => {
      const index = state.unique_item_codes.indexOf(uniqueItemCode)
      state.unique_item_codes.splice(index, 1)
      const index2 = state.checkedName.indexOf(name)
      state.checkedName.splice(index2, 1)
      const el2 = document.getElementsByClassName('all-check')
      for (const element2 of el2) {
        element2.checked = false
      }
    }
    /**
     * end of checkbox
     * */

    const openDialog = () => {
      if (state.unique_item_codes.length > 0) {
        state.showDialog = true
      } else {
        ElMessage.error($t('$itemCheckboxIsEmpty'))
      }
    }

    /**
     * ファイル名を生成する関数
     * state.categoryTitles のサンプル: "家電&カメラ>カメラ>デジタルカメラ"
     * @returns {string} 安全なファイル名
     */
    // const getFileName = () => {
    //   try {
    //     // ジャンル
    //     const category = props.categoryTitles ? `${String(props.categoryTitles)}_` : ''
    //     const safeCategory = category.replace(/>/g, '-')
    //     // 入力値
    //     const jan = state.params.jan ? `${String(state.params.jan)}_` : ''
    //     const item = state.params.item_keyword_like ? `${String(state.params.item_keyword_like)}_` : ''
    //     const shop = state.params.shop_keyword_like ? `${String(state.params.shop_keyword_like)}_` : ''
    //     // 日付
    //     const now = new Date()
    //     if (isNaN(now.getTime())) { throw new Error("Invalid Date detected") }
    //     const date = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}${String(now.getHours()).padStart(2, '0')}${String(now.getMinutes()).padStart(2, '0')}${String(now.getSeconds()).padStart(2, '0')}`
    //     // 結合
    //     let fileName = `${safeCategory}${jan}${item}${shop}${date}`
    //     // OSが利用できない記号を省く
    //     fileName = validateFileName(fileName)
    //     // ファイル名が長すぎる場合の制限（255文字以内）
    //     if (fileName.length > 255) {
    //       fileName = fileName.substring(0, 255)
    //     }
    //     return fileName
    //   } catch (error) {
    //     console.error("getFileName() Error:", error)
    //     return ''
    //   }
    // }

    const fetchItemData = async (type, info) => {
      if (type === 'order') {
        state.params.sort_type = info.prop
        state.params.order_type = info.order === 'descending' ? 'desc' : 'asc'
        defaultSort.value.prop = info.prop
        defaultSort.value.order = info.order
        const data = cloneDeep(state.params)
        mixParams.params = data
        queryData(1, true)
        clearAllCheckbox()
      } else if (type === 'download') {
        NDownLoad({ ...state.params, dl_type: info }, ITEM_URL.SEARCHITEM, info) // getFileNameはPDFエクスポートに影響するため削除
      } else if (type === 'search') {
        state.params.sort_type = defaultSort.value.prop
        state.params.order_type =
          defaultSort.value.order === 'descending' ? 'desc' : 'asc'
        const data = cloneDeep(state.params)
        mixParams.params = data
        state.myCurPage = getLocal(state.market + 'itemSearchCondition').curPage
        queryData(state.myCurPage, true)
        clearAllCheckbox()
      }
    }

    function insertLineBreaks(text, length) {
      let result = ''
      for (let i = 0; i < text.length; i += length) {
        result += text.slice(i, i + length) + '\n'
      }
      return result
    }

    const resultFunction = (data) => {
      state.myCurPage = curPage.value
      return data
    }

    const mixParams = {
      cancelMountedQuery: true,
      step: 1,
      params: state.params,
      apiFunc: searchItem,
      resultFunc: resultFunction
    }

    watch(
      () => state.myCurPage,
      () => {
        const obj = getLocal(state.market + 'itemSearchCondition')
        if (obj) {
          obj.curPage = state.myCurPage
          localStorage.setItem(
            state.market + 'itemSearchCondition',
            JSON.stringify(obj)
          )
        }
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

    function scrollIntoView() {
      const element = document.getElementById('searchItem' + 'Frame')
      element.scrollIntoView()
    }

    const {
      loading,
      curPage,
      pageSize,
      result: tableData,
      totalNum,
      resData,
      queryData
    } = useMixPagination(mixParams)

    const langStore = useStore()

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
      () => langStore.state.lang.language,
      () => {
        getTableName()
      }
    )

    return {
      unescapeHtml,
      insertLineBreaks,
      resize,
      emitDownload,
      loading,
      curPage,
      pageSize,
      tableData,
      totalNum,
      resData,
      queryData,
      openDialog,
      fetchItemData,
      getAllAuth,
      defaultSort,
      compare,
      pickupItems,
      clearItems,
      statSimple,
      ...toRefs(state),
      scrollIntoView,
      showCreateModal,
      handleCreateFolder
    }
  }
})
</script>
<style lang="scss" scoped>
:deep(.el-table th.el-table__cell) {
  padding: 4px 0;
}

:deep(.el-table th .cell) {
  line-height: 110% !important;
}

:deep(.el-pagination) {
  margin-top: 0;
  padding-bottom: 8px;
  padding-top: 8px;
}

:deep(.el-form-item__label) {
  font-weight: bold;
  line-height: 250%;
}

:deep(.el-select .el-input__wrapper) {
  width: 240px;
}

:deep(.el-form-item) {
  margin-bottom: 8px;
}

:deep(.el-table .cell a) {
  color: #3a6fab;
}

:deep(.el-table .cell .genre) {
  line-height: 1.4286;
}

:deep(.el-table .cell .genre-text) {
  color: $grey-10 !important;
}

:deep(.el-table .el-table__cell .el-popper .el-popper__arrow) {
  display: block !important;
}

:deep(.search-image) {
  height: 60px !important;
  vertical-align: middle;
  width: 60px;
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
