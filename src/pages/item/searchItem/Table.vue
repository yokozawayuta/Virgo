<template>
  <ResultFrame>
    <ChartFrame>
      <template #title>
        <q-icon name="fas fa-list"></q-icon>
        {{ $t('$amountItem') }}( n / n )
      </template>
      <template #btns>
        <!-- <span class="q-mr-xs">
          <NButton
            colorType="white"
            @click.stop="showOrder()"
            class="btn"
            :class="{ active: isActive }"
          >
            並替
          </NButton>
        </span>
        <span class="q-mr-md">
          <NButton colorType="white" @click.stop="openDialog()">削除</NButton>
        </span> -->
      </template>
      <template #content>
        <div class="table-content" v-loading="loading">
          <NTable
            :tableData="tableData"
            :tableName="tableName"
            :multipleSelect="true"
            border
            stripe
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
import { defineComponent, inject, reactive, toRefs, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useMixPagination } from 'src/util/mixPagination.js'
import { getSmallImg } from 'src/util/getSmallImg.js'
import { searchItem, noticeItems, noticeItemByUrl } from 'src/api/item.js'
import { numFormat } from 'src/util/numFormat'
import { $t } from 'src/boot/i18n'
import ResultFrame from 'src/components/ResultFrame'
import ChartFrame from 'src/components/ChartFrame'
import store from 'src/store/index.js'
import NTable from 'src/components/NTable.vue'
import ToolTip from 'src/components/Tooltip'
import NButton from 'src/components/NButton'
import { cloneDeep } from 'lodash'
export default defineComponent({
  name: 'searchItemTable',
  components: {
    ResultFrame,
    ChartFrame,
    NTable,
    NButton
  },
  props: {
    params: {
      default: {}
    }
  },
  injects: ['refresh'],
  setup(props) {
    const router = useRouter()
    const state = reactive({
      catalogId: history.state.catalogId ? history.state.catalogId : 0,
      catalogName: history.state.catalogName
        ? history.state.catalogName
        : 'ALL',
      refresh: inject('refresh'),
      params: inject('searchParams'),
      market: router.currentRoute.value.query?.Cpage || 'rakuten',
      tableName: [
        // image
        {
          width: 80,
          fixed: true,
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
          sortable: 'custom',
          render(h, scope) {
            return numFormat(scope.price)
          }
        },
        // advertise
        {
          label: $t('$advertise'),
          width: 60,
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
          prop: 'last_total',
          minWidth: 400,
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
                  sortable: 'custom',
                  width: 90,
                  fitColumn: true,
                  render(h, scope) {
                    return numFormat(scope.last_7_sales)
                  }
                },
                {
                  label: $t('$quantity'),
                  sortable: 'custom',
                  width: 65,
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
                  sortable: 'custom',
                  fitColumn: true,
                  render(h, scope) {
                    return numFormat(scope.last_14_sales)
                  }
                },
                {
                  label: $t('$quantity'),
                  width: 65,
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
                  sortable: 'custom',
                  fitColumn: true,
                  render(h, scope) {
                    return numFormat(scope.last_30_sales)
                  }
                },
                {
                  label: $t('$quantity'),
                  width: 65,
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
          sortable: 'custom',
          render(h, scope) {
            return numFormat(scope.review_num)
          }
        },
        // rating
        {
          label: $t('$evaluation'),
          width: 45,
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

    const addItemByUniqueItemCode = () => {
      noticeItems({
        market: state.market,
        unique_item_codes: ['1#:@candymagic#:@rv-100'],
        catalog_id: 0
      }).then((res) => {
        // console.log(res)
      })
    }
    const addItemByURL = () => {
      noticeItemByUrl({
        market: state.market,
        item_url: 'https://item.rakuten.co.jp/alice-zk/ny263',
        catalog_id: 42119
      }).then((res) => {
        // console.log(res)
      })
    }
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

    const resultFunction = (data) => {
      state.refresh = false
      console.log(state.refresh)
      return data
    }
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
</style>
