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
        {{ $t('$amountItem') }}
        <el-tooltip
          class="box-item"
          content="現在追跡中/追跡上限"
          placement="bottom"
          effect="light"
          :offset="1"
        >
          ({{ count }}/{{ limit }})
        </el-tooltip>
      </template>
      <template #btns>
        <span class="q-mr-xs">
          <NButton
            colorType="white"
            @click.stop="showOrder()"
            class="btn"
            :class="{ active: isActive }"
          >
            <q-icon name="fas fa-sort"></q-icon>
            {{ $t('$sort') }}
          </NButton>
        </span>
        <span class="q-mr-md">
          <NButton colorType="white" @click.stop="openDialog()">
            <q-icon name="fas fa-minus-circle"></q-icon>
            {{ $t('$delete3') }}
          </NButton>
        </span>
      </template>
      <template #content>
        <div class="table-content" v-loading2="loading">
          <NTable
            ref="tableRef"
            :tableName="tableName"
            :tableData="tableData"
            :cell-style="cellStyle"
            :headerMethod="headerCellStyle"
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
  <ItemDeleteCatalogDialog
    :itemList="itemList"
    :checked="checked"
    :checkedName="checkedName"
    @reset="clearChecked"
  />
</template>

<script>
import { defineComponent, reactive, toRefs, watch, inject, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useStore } from 'vuex'

import { ElMessage } from 'element-plus'

import {
  getCatalogList,
  orderCatalog,
  deleteCatalog,
  RESPONSE_CODE_SUCCESS
} from '@/api/item.js'
import { $t } from '@/boot/i18n'
import {
  Tooltip,
  ChartFrame,
  NButton,
  NTable,
  ResultFrame
} from '@/components/'
import ItemDeleteCatalogDialog from '@/components/pages/item/catalogList/partials/ItemDeleteCatalogDialog.vue'
import ItemRenameCatalog from '@/components/pages/item/catalogList/partials/ItemRenameCatalog.vue'
import store from '@/store/index.js'
import { getSmallImg, useMixPagination, numFormat } from '@/util/'

export default defineComponent({
  name: 'CatalogListTable',
  components: {
    ResultFrame,
    ChartFrame,
    NTable,
    NButton,
    ItemDeleteCatalogDialog
  },
  emits: ['emitDownload'],
  injects: ['showDialog', 'refresh'],
  setup(_, { emit }) {
    const router = useRouter()
    const route = useRoute()
    const emitDownload = (type) => {
      emit('download', type)
    }
    const resize = () => {
      //
    }
    const state = reactive({
      chartId: 'catalog',
      tableRef: null,
      market: route.query?.Cpage || 'rakuten',
      checked: [],
      checkedName: [],
      isOrderStatus: false,
      isActive: false,
      showDialog: inject('showDialog'),
      refresh: inject('refresh'),
      catalogTitles: inject('catalogTitles'),
      tableName: [],
      can_delete_item_count: inject('can_delete_item_count'),
      cannot_delete_item_count: inject('cannot_delete_item_count'),
      isAllDelete: inject('isAllDelete'),
      itemList: []
    })

    const langStore = useStore()

    const initTableName = () => {
      state.tableName = []
      state.tableName.push(
        {
          label: $t('$itemImg'),
          width: 80,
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
        {
          label: $t('$folderName'),
          width: 375,
          prop: 'catalog_title',
          render(h, scope) {
            const props = `${scope.catalog_id} ${scope.catalog_title}`
            console.log(props, 'props')
            return h('div', [
              h('span', { id: scope.catalog_id }, scope.catalog_title + ' '),
              h(ItemRenameCatalog, {
                name: props
              })
            ])
          }
        }
      )
      if (state.market === 'amazon') {
        state.tableName.push({
          label: $t('$amountAsin'),
          minWidth: 70,
          prop: 'item_count'
        })
      } else {
        state.tableName.push(
          {
            label: $t('$amountItem'),
            minWidth: 70,
            align: 'right',
            prop: 'item_count'
          },
          {
            label: $t('$amountShop'),
            minWidth: 90,
            align: 'right',
            prop: 'shop_count'
          }
        )
      }
      state.tableName.push(
        {
          label: $t('$price3'),
          align: 'right',
          width: 'auto',
          minWidth: 80,
          render(h, scope) {
            return h(<span>{numFormat(scope.avg_price)}</span>)
          },
          headerRender(h, _) {
            if (state.market === 'amazon') {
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
            } else {
              return (
                'span',
                {},
                [h('span', { style: 'line-height:20px;' }, $t('$price3'))]
              )
            }
          }
        },
        {
          label: $t('$lastSaleAll2'),
          minWidth: 210,
          children: [
            {
              label: $t('$7days'),
              fitColumn: true,
              children: [
                {
                  label: $t('$sales'),
                  width: 'auto',
                  align: 'right',
                  fitColumn: true,
                  render(h, scope) {
                    return h(
                      <span>{numFormat((scope.last_7_sales * 1) / 1000)}</span>
                    )
                  }
                }
              ],
              width: 'auto'
            },
            {
              label: $t('$14days'),
              children: [
                {
                  label: $t('$sales'),
                  fixed: false,
                  width: 'auto',
                  align: 'right',
                  fitColumn: true,
                  render(h, scope) {
                    return h(
                      <span>{numFormat((scope.last_14_sales * 1) / 1000)}</span>
                    )
                  }
                }
              ],
              fitColumn: true,
              width: 'auto'
            },
            {
              label: $t('$30days'),
              children: [
                {
                  label: $t('$sales'),
                  width: 'auto',
                  fitColumn: true,
                  align: 'right',
                  render(h, scope) {
                    return h(
                      <span>{numFormat((scope.last_30_sales * 1) / 1000)}</span>
                    )
                  }
                }
              ],
              fitColumn: true,
              width: 'auto'
            }
          ]
        }
      )
      if (state.market === 'amazon') {
        state.tableName.push({
          label: $t('$group_asin') + $t('$group_asin_sales'),
          minWidth: 60,
          align: 'right',
          fitColumn: true,
          children: [
            {
              label: $t('$trend_index10') + $t('$trend_table4P2'),
              width: 100,
              align: 'right',
              fitColumn: true,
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
              width: 100,
              align: 'right',
              fitColumn: true,
              render(_, scope) {
                const count = numFormat(scope.group_last_30_num)
                return count
              }
            }
          ]
        })
      }
      state.tableName.push(
        {
          label: $t('$operation'),
          width: 180,
          fixed: 'right',
          render(h, scope) {
            return h('div', { class: 'text-center aj_addBorderLeft' }, [
              h(() => [
                h(
                  NButton,
                  {
                    colorType: 'orange',
                    class: 'q-mr-xs',
                    style: 'color: white;display: inline-block;',
                    onClick(event) {
                      linkTo(
                        'itemListItem',
                        {
                          catalogId: scope.catalog_id,
                          catalogTitle: scope.catalog_title
                        },
                        {
                          Cpage: state.market,
                          catalogId: scope.catalog_id
                        }
                      )
                    }
                  },
                  () => $t('$itemOmit')
                )
              ]),
              h(() => [
                h(
                  NButton,
                  {
                    colorType: 'orange',
                    class: 'q-mr-xs',
                    style: 'color: white;display: inline-block;',
                    onClick(event) {
                      linkTo(
                        'itemTrend',
                        {
                          catalogId: scope.catalog_id,
                          catalogTitle: scope.catalog_title
                        },
                        { Cpage: state.market, catalogId: scope.catalog_id }
                      )
                    }
                  },
                  () => $t('$trendOmit')
                )
              ]),
              h(() => [
                h(
                  NButton,
                  {
                    colorType: 'orange',
                    class: 'q-mr-xs',
                    style:
                      state.market === 'amazon'
                        ? 'color: white;display: none;'
                        : 'color: white;display: inline-block;',
                    onClick(event) {
                      linkTo(
                        'itemTrack',
                        {
                          catalogId: scope.catalog_id,
                          catalogTitle: scope.catalog_title
                        },
                        { Cpage: state.market, catalogId: scope.catalog_id }
                      )
                    }
                  },
                  () => $t('$trackOmit')
                )
              ])
            ])
          }
        },
        {
          headerRender(h) {
            const vnode = h('div', [
              h('input', {
                type: 'checkbox',
                id: 'checkAll',
                onChange(event) {
                  selectAllCheckBox(event.srcElement.checked)
                },
                class: 'all-check',
                style:
                  'margin-right: 4px; vertical-align: -0.06em; transform: scale(1.4);'
              }),
              h(
                'label',
                {
                  for: 'checkAll'
                },
                $t('$choose')
              )
            ])
            return vnode
          },
          label: $t('$choose'),
          fixed: 'right',
          width: 90,
          render(h, scope) {
            const vnode = h('input', {
              type: 'checkbox',
              onChange(event) {
                selectEachCheckBox(
                  scope.catalog_id,
                  scope.catalog_title,
                  event.srcElement.checked
                )
              },
              value: scope.catalog_id,
              class: 'each-check',
              style: 'transform: scale(1.4);'
            })
            return vnode
          }
        }
      )
    }

    const showOrder = () => {
      clearChecked()
      state.isOrderStatus = !state.isOrderStatus
      state.isActive = !state.isActive
      if (!state.isActive) {
        document.activeElement.blur()
      }
      if (state.isOrderStatus) {
        state.tableName.unshift({
          label: '',
          width: 50,
          render(h, scope) {
            return h('div', {}, [
              h('div', {
                class: 'move move-top-button',
                catalog_id: scope.catalog_id,
                title: $t('$toTop'),
                style: 'background-image:url(button-group2.png)',
                onClick: () => handleOrder(scope.catalog_id, 'top')
              }),
              h('div', {
                class: 'move move-up-button',
                catalog_id: scope.catalog_id,
                title: $t('$upOne'),
                style: 'background-image:url(button-group2.png)',
                onClick: () => handleOrder(scope.catalog_id, 'up')
              }),
              h('div', {
                class: 'move move-bottom-button',
                catalog_id: scope.catalog_id,
                title: $t('$toTheEnd'),
                style: 'background-image:url(button-group2.png)',
                onClick: () => handleOrder(scope.catalog_id, 'bottom')
              }),
              h('div', {
                class: 'move move-down-button',
                catalog_id: scope.catalog_id,
                title: $t('$downOne'),
                style: 'background-image:url(button-group2.png)',
                onClick: () => handleOrder(scope.catalog_id, 'down')
              })
            ])
          }
        })
      } else {
        state.tableName.shift()
      }
    }
    const handleOrder = (id, order) => {
      const params = {
        market: state.market,
        catalog_id: id,
        order_type: order
      }
      orderCatalog(params)
        .then((res) => {
          if (res.data.code === RESPONSE_CODE_SUCCESS) {
            state.refresh = true
          } else {
            ElMessage.error($t('$operationIncomplete'))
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
    const selectAllCheckBox = (checked) => {
      if (checked) {
        checkAllCheckbox()
      } else {
        clearAllCheckbox()
      }
    }
    const selectEachCheckBox = (id, name, checked) => {
      if (checked) {
        checkCheckbox(id, name)
      } else {
        clearCheckbox(id, name)
      }
    }
    const checkAllCheckbox = () => {
      state.checked = []
      state.checkedName = []
      for (const element of tableData.value) {
        state.checked.push(element?.catalog_id)
        state.checkedName.push(element?.catalog_title)
      }
      const el = document.getElementsByClassName('each-check')
      for (const element of el) {
        element.checked = true
      }
    }
    const clearAllCheckbox = () => {
      state.checked = []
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
    const checkCheckbox = (id, name) => {
      state.checked.push(id)
      state.checkedName.push(name)
      let count = 0
      tableData.value.forEach((item) => {
        if (item.can_delete > 0) {
          count++
        }
      })
      if (state.checked.length === count) {
        const el2 = document.getElementsByClassName('all-check')
        for (const element2 of el2) {
          element2.checked = true
        }
      }
    }
    const clearCheckbox = (id, name) => {
      const index = state.checked.indexOf(id)
      state.checked.splice(index, 1)
      const index2 = state.checkedName.indexOf(name)
      state.checkedName.splice(index2, 1)
      const el2 = document.getElementsByClassName('all-check')
      for (const element2 of el2) {
        element2.checked = false
      }
    }
    const openDialog = () => {
      console.log(state.checked.length)
      if (state.checked.length === totalNum.value) {
        ElMessage.error($t('$allFoldersAreSelected'))
      } else if (state.checked.length === 0) {
        ElMessage.error($t('$checkboxIsEmpty'))
      } else if (state.checked.length > 0) {
        const checkedArray = []
        for (const item of state.checked) {
          checkedArray.push(item)
        }
        const params = {
          market: state.market,
          catalog_ids: checkedArray,
          is_force: 0
        }
        deleteCatalog(params)
          .then((res) => {
            if (res.data.code === RESPONSE_CODE_SUCCESS) {
              const list = res.data.data.list
              state.itemList = list
              let count = 0
              list.forEach((item, _) => {
                if (item.cannot_delete_item_count > 0) {
                  count++
                }
                state.can_delete_item_count.push(item.can_delete_item_count)
                state.cannot_delete_item_count.push(
                  item.cannot_delete_item_count
                )
              })
              if (count > 0) {
                state.isAllDelete = false
              } else {
                state.isAllDelete = true
              }
              state.showDialog = true
            } else {
              ElMessage.error($t('$deleteCatalogFailed'))
            }
          })
          .catch((res) => {
            errorHandler(res)
          })
      }
    }
    function clearChecked() {
      state.checked = []
      state.itemList = []
      state.checkedName = []
    }
    const resultFunction = (data) => {
      state.catalogTitles = data.map((item) => item.catalog_title)
      clearAllCheckbox()
      state.refresh = false
      moveToTop()
      store.commit('item/setNoticeItemCount', resData.value.notice_item_count)
      store.commit('item/setNoticeItemLimit', resData.value.notice_item_limit)

      // if (route.query.catalogName) {
      //   const result = data.filter((data) =>
      //     data.catalog_title.includes(route.query.catalogName)
      //   )
      //   return result
      // } else {
      //   return data
      // }
      return data
    }
    const count = computed(() => {
      return store.state.item.count
    })
    const limit = computed(() => {
      return store.state.item.limit
    })
    const linkTo = (name, state, query) => {
      router.push({ name, state, query })
    }
    const moveToTop = () => {
      const scrollHeight = curPage.value > 1 ? 340 : 0
      window.scrollTo({
        top: scrollHeight,
        behavior: 'smooth'
      })
    }

    initTableName()

    watch(
      () => state.refresh,
      (newVal) => {
        if (newVal) {
          queryData(curPage.value, true)
        }
      }
    )
    watch(
      () => langStore.state.lang.language,
      () => {
        initTableName()
        console.log(state.tableName, 'state.tableName')
        console.log(tableData.value, 'tableData')
      }
    )

    const params = {
      market: state.market,
      catalog_id: 0,
      keyword: route.query.catalogName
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
      apiFunc: getCatalogList,
      resultFunc: resultFunction,
      params
    })
    function cellStyle({ row, column, rowIndex, columnIndex }) {
      if (state.market === 'amazon') {
        if (state.isOrderStatus) {
          if (columnIndex === 8 || columnIndex === 9) {
            return {
              background: 'rgba(64, 158, 255, 0.2)'
            }
          }
        } else {
          if (columnIndex === 7 || columnIndex === 8) {
            return {
              background: 'rgba(64, 158, 255, 0.2)'
            }
          }
        }
      }
    }
    function headerCellStyle({ row, column, rowIndex, columnIndex }) {
      if (state.market === 'amazon') {
        if (state.isOrderStatus) {
          if (
            (rowIndex === 0 && columnIndex === 6) ||
            (rowIndex === 1 && (columnIndex === 3 || columnIndex === 4))
          ) {
            return { background: 'rgba(64, 158, 255, 0.2)' }
          }
        } else {
          if (
            (rowIndex === 0 && columnIndex === 5) ||
            (rowIndex === 1 && (columnIndex === 3 || columnIndex === 4))
          ) {
            return { background: 'rgba(64, 158, 255, 0.2)' }
          }
        }
      }
    }
    return {
      resize,
      emitDownload,
      cellStyle,
      headerCellStyle,
      loading,
      curPage,
      pageSize,
      tableData,
      totalNum,
      resData,
      count,
      limit,
      queryData,
      openDialog,
      showOrder,
      linkTo,
      NButton,
      ItemRenameCatalog,
      clearAllCheckbox,
      clearChecked,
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
  margin-top: 0;
  padding-bottom: 8px;
  padding-top: 8px;
}

.btn.active {
  background-color: #337ab7;
  color: #fff;
}

:deep(.el-message) {
  z-index: 2004 !important;
}
</style>
