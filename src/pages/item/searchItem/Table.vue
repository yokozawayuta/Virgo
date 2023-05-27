<template>
  {{ checkedName }}
  {{ unique_item_codes }}
  <ResultFrame>
    <div class="b-flex b-justify-end">
      <el-form class="form" label-position="right" label-width="120px">
        <el-form-item :label="$t('$destinationFolder')">
          <NSelect
            v-model="catalog"
            :dataList="catalogList"
            class="select-Width1"
          ></NSelect>
        </el-form-item>
      </el-form>
    </div>
    <ChartFrame>
      <template #title>
        <q-icon name="fas fa-list"></q-icon>
        <!-- {{ $t('$amountItem') }}( n / n ) -->
      </template>
      <template #btns>
        <div class="q-mr-xs" v-if="getAllAuthPro('CsvDownload')">
          <NButton
            colorType="white"
            class="btn"
            @click.stop="fetchItemData('download', 'xls')"
          >
            <q-icon class="fas fa-download q-mr-xs"></q-icon>
            XLS DL
          </NButton>
        </div>
        <div class="q-mr-md" v-if="getAllAuthPro('CsvDownload')">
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
          <NButton colorType="white" @click.stop="openDialog()">追跡</NButton>
        </div>
      </template>
      <template #content>
        <div class="table-content" v-loading="loading">
          <NTable
            border
            stripe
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
          />
        </div>
      </template>
    </ChartFrame>
  </ResultFrame>
  <NButton
    id=""
    type="default"
    class=""
    colorType="green"
    @click="addByUniqueItemCode"
  >
    addByUniqueItemCode
  </NButton>
  <NButton
    id=""
    type="default"
    class=""
    colorType="green"
    @click="addItemByURL"
  >
    addItemByURL
  </NButton>
  <!--<NButton id="" type="default" class="" colorType="green" @click="compare">
    compare
  </NButton> -->
</template>
<script>
import { defineComponent, inject, reactive, toRefs, watch, ref } from 'vue'
import { useRouter } from 'vue-router'
import { cloneDeep } from 'lodash'
import { $t } from 'src/boot/i18n'
import { ElMessage } from 'element-plus'
import store from 'src/store/index.js'
import { useMixPagination } from 'src/util/mixPagination.js'
import { getSmallImg } from 'src/util/getSmallImg.js'
import { numFormat } from 'src/util/numFormat'
import { NDownLoad } from 'src/util/download'
import {
  searchItem,
  getCatalogs,
  getItemFolderListFolder,
  noticeItems,
  noticeItemByUrl,
  ITEM_URL
} from 'src/api/item.js'
import ResultFrame from 'src/components/ResultFrame'
import ChartFrame from 'src/components/ChartFrame'
import NTable from 'src/components/NTable'
import ToolTip from 'src/components/Tooltip'
import NButton from 'src/components/NButton'
import NSelect from 'src/components/form/NSelect'

export default defineComponent({
  name: 'searchItemTable',
  components: {
    ResultFrame,
    ChartFrame,
    NTable,
    NButton,
    NSelect
  },
  props: {
    params: {
      default: {}
    }
  },
  injects: ['refresh'],
  setup(prop) {
    const router = useRouter()
    const defaultSort = ref({
      prop: 'last_30_sales',
      order: 'descending'
    })
    const state = reactive({
      catalogId: history.state.catalogId ? history.state.catalogId : 0,
      catalogName: history.state.catalogName
        ? history.state.catalogName
        : 'ALL',
      refresh: inject('refresh'),
      params: inject('searchParams'),
      chartId: 'searchItem',
      catalog: '',
      catalogList: [],
      market: router.currentRoute.value.query?.Cpage || 'rakuten',
      checkedName: [],
      unique_item_codes: [],
      showDialog: false,

      tableName: [
        // image
        {
          width: 80,
          fixed: true,
          prop: 'item_image',
          render(h, scope) {
            const img = scope.item_image ? scope.item_image : ''
            const url = getSmallImg(state.market, img)
            return h('img', {
              src: url,
              style:
                'width:auto; height:auto; max-width:60px; max-height:60px; vertical-align:middle;'
            })
          }
        },
        // itemTitle
        {
          label: $t('$itemName'),
          width: 'auto',
          minWidth: 160,
          prop: 'item_title',
          render(h, scope) {
            const trimmed =
              scope?.item_title?.length > 100
                ? scope?.item_title?.substring(0, 100) + '...'
                : scope.item_title
            return h(
              'a',
              {
                href: scope.item_url,
                target: '_blank',
                title: trimmed
              },
              trimmed
            )
          }
        },
        // shop name
        {
          label: $t('$shopName'),
          width: 100,
          prop: 'shop_url',
          render(h, scope) {
            return h('div', {}, [
              h(
                'a',
                { target: '_blank', href: scope.shop_url },
                scope.shop_title
              )
            ])
          }
        },
        // genre
        {
          label: $t('$category'),
          width: 210,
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
                            }
                          }
                          linkTo('itemListItem', {}, {}, query())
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
        // price
        {
          label:
            router.currentRoute.value.query?.Cpage === 'amazon'
              ? $t('$price3')
              : $t('$price2'),
          width: 70,
          prop: 'price',
          sortable: 'custom',
          render(h, scope) {
            return numFormat(scope.price)
          }
        },
        // advertise
        {
          label: $t('$advertise'),
          width: 60,
          prop: 'has_ads',
          sortable: 'custom',
          render(h, scope) {
            return h('div', {}, [
              h(
                'span',
                {
                  class: scope.has_ads ? 'postage-red' : 'postage-blue'
                },
                scope.has_ads ? $t('$have') : $t('$none')
              )
            ])
          }
        },
        // stock
        {
          label: $t('$inventory'),
          width: 45,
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
        // point
        {
          label: $t('$point'),
          width: 45,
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
              width: 80,
              children: [
                {
                  headerRender(h, scope) {
                    const m7 = () => {
                      switch (state.market) {
                        case 'rakuten':
                          return $t('$salesDescription7daysRakuten')
                        case 'yahoo':
                          return $t('$salesDescription7daysYahoo')
                        default:
                          return $t('$salesDescription7daysAmazon')
                      }
                    }
                    return (
                      'span',
                      {},
                      [
                        h('span', {}, $t('$sales')),
                        h(ToolTip, {
                          msg: m7()
                        })
                      ]
                    )
                  },
                  label: $t('$sales'),
                  width: 90,
                  prop: 'last_7_sales',
                  sortable: 'custom',
                  fitColumn: true,
                  render(h, scope) {
                    return numFormat(scope.last_7_sales)
                  }
                },
                {
                  label: $t('$quantity'),
                  width: 65,
                  prop: 'last_7_num',
                  sortable: 'custom',
                  fitColumn: true,
                  render(h, scope) {
                    return numFormat(scope.last_7_num)
                  }
                }
              ]
            },
            // 2week
            {
              label: $t('$14days'),
              width: 80,
              children: [
                {
                  headerRender(h, scope) {
                    const m14 = () => {
                      switch (state.market) {
                        case 'rakuten':
                          return $t('$salesDescription14daysRakuten')
                        case 'yahoo':
                          return $t('$salesDescription14daysYahoo')
                        default:
                          return $t('$salesDescription14daysAmazon')
                      }
                    }
                    return (
                      'span',
                      {},
                      [
                        h('span', {}, $t('$sales')),
                        h(ToolTip, {
                          msg: m14()
                        })
                      ]
                    )
                  },
                  label: $t('$sales'),
                  width: 90,
                  prop: 'last_14_sales',
                  sortable: 'custom',
                  fitColumn: true,
                  render(h, scope) {
                    return numFormat(scope.last_14_sales)
                  }
                },
                {
                  label: $t('$quantity'),
                  width: 65,
                  prop: 'last_14_num',
                  sortable: 'custom',
                  fitColumn: true,
                  render(h, scope) {
                    return numFormat(scope.last_14_num)
                  }
                }
              ]
            },
            // 1month
            {
              label: $t('$30days'),
              width: 80,
              children: [
                {
                  headerRender(h, scope) {
                    const m30 = () => {
                      switch (state.market) {
                        case 'rakuten':
                          return $t('$salesDescription30daysRakuten')
                        case 'yahoo':
                          return $t('$salesDescription30daysYahoo')
                        default:
                          return $t('$salesDescription30daysAmazon')
                      }
                    }
                    return h('span', {}, [
                      h('span', {}, $t('$sales')),
                      h(ToolTip, {
                        msg: m30()
                      })
                    ])
                  },
                  label: $t('$sales'),
                  width: 90,
                  prop: 'last_30_sales',
                  sortable: 'custom',
                  fitColumn: true,
                  render(h, scope) {
                    return numFormat(scope.last_30_sales)
                  }
                },
                {
                  label: $t('$quantity'),
                  width: 65,
                  prop: 'last_30_num',
                  sortable: 'custom',
                  fitColumn: true,
                  render(h, scope) {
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
          sortable: 'custom',
          render(h, scope) {
            return numFormat(scope.review_num)
          }
        },
        // rating
        {
          label: $t('$evaluation'),
          width: 45,
          prop: 'review_rate',
          sortable: 'custom',
          render(h, scope) {
            return numFormat(scope.review_rate)
          }
        },
        // track_count
        {
          label: $t('$trackCount'),
          width: 45,
          prop: 'track_count',
          sortable: 'custom'
        },
        // operation
        {
          label: $t('$operate'),
          width: 70,
          fixed: 'right',
          render(h, scope) {
            return h(
              'span',
              {
                class: 'shop-operate',
                onClick: () => {
                  console.log(scope)
                  // FIXME: shopID is obsolete.
                  const params = {
                    id: '206032'
                  }
                  const state = {
                    catalogId: 0
                  }
                  const query = {
                    catalogId: 0,
                    itemCode: scope.item_code,
                    access_type: '',
                    date: 0
                  }
                  linkTo('itemRankTrend', params, state, query)
                }
              },
              $t('$shop_operate')
            )
          }
        },
        // checkbox
        {
          headerRender(h) {
            const vnode = h('div', [
              h('span', $t('$choose')),
              h('input', {
                type: 'checkbox',
                onChange(event) {
                  selectAllCheckBox(event.srcElement.checked)
                },
                class: 'all-check',
                style: 'margin-right: 0px; vertical-align: -0.06em;'
              })
            ])
            return vnode
          },
          label: $t('$choose'),
          width: 50,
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
              class: 'each-check'
            })
            return vnode
          }
        }
      ]
    })
    // end of state

    // init: item Limit
    const itemLimit = ref(store.state.item.limit)
    if (itemLimit.value === 0) {
      getItemFolderListFolder({
        market: state.market,
        catalog_id: 0,
        initPageSize: 20,
        initPage: 1
      })
        .then((res) => {
          if (res.data.code === 20000) {
            store.commit(
              'item/setNoticeItemLimit',
              res.data.data.notice_item_limit
            )
            itemLimit.value = store.state.item.limit
          }
        })
        .catch((error) => {
          console.log(error.toJSON())
        })
    }
    // init: create Destination Folder List
    if (state.catalogList.length === 0) {
      getCatalogs({ market: state.market })
        .then((res) => {
          if (res.data.code === 20000) {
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
        .catch((error) => {
          console.log(error.toJSON())
        })
    }

    // FIXME: underConstruction
    const addItemByUniqueItemCode = () => {
      noticeItems({
        market: state.market,
        unique_item_codes: ['1#:@candymagic#:@rv-100'],
        catalog_id: 0
      })
        .then((res) => {
          // console.log(res)
        })
        .catch((error) => {
          console.log(error.toJSON())
        })
    }

    // FIXME: underConstruction
    const addItemByURL = () => {
      noticeItemByUrl({
        market: state.market,
        item_url: 'https://item.rakuten.co.jp/alice-zk/ny263',
        catalog_id: 42119
      })
        .then((res) => {
          // console.log(res)
        })
        .catch((error) => {
          console.log(error.toJSON())
        })
    }

    // FIXME: underConstruction
    const compare = (items) => {
      const compareItems = items
      router.push({
        name: 'itemCompareItem',
        state: { catalogId: state.catalogId, compare: compareItems }
      })
    }
    const getAllAuthPro = (auth) => {
      return store.getters['example/getAllAuthPro'](auth)
    }

    const linkTo = (name, params, state, query) => {
      router.push({ name, params, state, query })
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
    /**
     * end of checkbox
     * */

    // FIXME: underConstruction
    const openDialog = () => {
      if (state.unique_item_codes.length > 0) {
        state.showDialog = true
      } else {
        ElMessage.error($t('$itemCheckboxIsEmpty'))
      }
    }

    // const params = reactive({
    //   market: router.currentRoute.value.query?.Cpage || 'rakuten',
    //   catalog_id: router.currentRoute.value.query?.catalogId,
    //   track_type: router.currentRoute.value.query?.type
    //     ? router.currentRoute.value.query?.type
    //     : '',
    //   sort_type: 'last_30_sales',
    //   order_type: 'desc'
    // })

    const fetchItemData = (type, info) => {
      console.log(info)
      // FIXME: prop shorted..
      if (type === 'order') {
        state.params.sort_type = info.prop
        state.params.order_type = info.order === 'descending' ? 'desc' : 'asc'
        defaultSort.value.prop = info.prop
        defaultSort.value.order = info.order
        queryData(1, true)
      } else if (type === 'category') {
        state.params.cid_path = info
        queryData(1, true)
      } else if (type === 'download') {
        NDownLoad({ ...state.params, dl_type: info }, ITEM_URL.SEARCHITEM, info)
      }
    }

    const resultFunction = (data) => {
      state.refresh = false
      return data
    }

    // FIXME: vue warn
    const mixParams = {
      cancelMountedQuery: true,
      step: 1,
      params: state.params,
      apiFunc: searchItem,
      resultFunc: resultFunction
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

    watch(
      () => state.refresh,
      (newVal) => {
        if (newVal) {
          const data = cloneDeep(state.params)
          mixParams.params = data
          queryData(1, true)
        }
      }
    )

    return {
      loading,
      curPage,
      pageSize,
      tableData,
      totalNum,
      resData,
      queryData,
      addItemByUniqueItemCode,
      addItemByURL,
      compare,
      openDialog,
      fetchItemData,
      getAllAuthPro,
      ...toRefs(state)
    }
  }
})
</script>
<style lang="scss" scoped>
:deep(.el-table th.el-table__cell) {
  padding: 4px 0;
}
:deep(.el-pagination) {
  margin-top: 0px;
  padding-top: 8px;
  padding-bottom: 8px;
}
:deep(.el-form-item__label) {
  font-weight: bold;
  line-height: 250%;
}
:deep(.el-select .el-input__wrapper) {
  width: 240px;
  // margin-right: 4px;
}
:deep(.el-form-item) {
  margin-bottom: 8px;
}
</style>
